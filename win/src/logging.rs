// Local, opt-in diagnostic logging for Pudding.
//
// The design contract lives in docs/LOGGING_DESIGN.md. This module deliberately has no
// third-party runtime dependency: serde_json is already used by the host, and the writer runs
// on one bounded background thread so a slow disk never blocks the UI or the input hook.

use std::collections::HashMap;
use std::fs::{self, File, OpenOptions};
use std::io::{BufWriter, Write};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::mpsc::{self, Receiver, SyncSender, TrySendError};
use std::sync::OnceLock;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

use serde_json::{json, Value};

const MAX_FILE_BYTES: u64 = 4 * 1024 * 1024;
const FLUSH_INTERVAL: Duration = Duration::from_secs(1);
const QUEUE_CAPACITY: usize = 4096;

static CONFIG: OnceLock<LogConfig> = OnceLock::new();
static LOGGER: OnceLock<LoggerHandle> = OnceLock::new();
static SESSION_DIR: OnceLock<PathBuf> = OnceLock::new();
static SESSION_NAME: OnceLock<String> = OnceLock::new();
static DROPPED: AtomicU64 = AtomicU64::new(0);

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum LogMode {
    Off,
    Standard,
    Diagnostic,
}

impl LogMode {
    fn parse(value: &str) -> Option<Self> {
        match value.trim().to_ascii_lowercase().as_str() {
            "off" | "none" | "disabled" => Some(Self::Off),
            "standard" | "normal" | "on" => Some(Self::Standard),
            "diagnostic" | "debug" | "trace" => Some(Self::Diagnostic),
            _ => None,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Off => "off",
            Self::Standard => "standard",
            Self::Diagnostic => "diagnostic",
        }
    }

    fn max_rank(self) -> u8 {
        match self {
            // Off still lets Error reach the legacy log, but creates no JSONL session.
            Self::Off => 0,
            Self::Standard => 2,
            Self::Diagnostic => 4,
        }
    }
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub enum LogLevel {
    Error,
    Warn,
    Info,
    Debug,
    Trace,
}

impl LogLevel {
    fn parse(value: &str) -> Option<Self> {
        match value.trim().to_ascii_lowercase().as_str() {
            "error" | "err" => Some(Self::Error),
            "warn" | "warning" => Some(Self::Warn),
            "info" => Some(Self::Info),
            "debug" => Some(Self::Debug),
            "trace" => Some(Self::Trace),
            _ => None,
        }
    }

    fn rank(self) -> u8 {
        match self {
            Self::Error => 0,
            Self::Warn => 1,
            Self::Info => 2,
            Self::Debug => 3,
            Self::Trace => 4,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Error => "error",
            Self::Warn => "warn",
            Self::Info => "info",
            Self::Debug => "debug",
            Self::Trace => "trace",
        }
    }
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub enum LogCategory {
    App,
    Perf,
    Web,
    Input,
    Settings,
    Update,
    Window,
    Crash,
}

impl LogCategory {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::App => "app",
            Self::Perf => "perf",
            Self::Web => "web",
            Self::Input => "input",
            Self::Settings => "settings",
            Self::Update => "update",
            Self::Window => "window",
            Self::Crash => "crash",
        }
    }

    fn parse(value: &str) -> Option<Self> {
        match value.trim().to_ascii_lowercase().as_str() {
            "app" => Some(Self::App),
            "perf" => Some(Self::Perf),
            "web" => Some(Self::Web),
            "input" => Some(Self::Input),
            "settings" => Some(Self::Settings),
            "update" => Some(Self::Update),
            "window" => Some(Self::Window),
            "crash" => Some(Self::Crash),
            _ => None,
        }
    }

    fn file_name(self) -> &'static str {
        match self {
            Self::App => "app.jsonl",
            Self::Perf => "perf.jsonl",
            Self::Web => "web.jsonl",
            Self::Input => "input.jsonl",
            Self::Settings => "settings.jsonl",
            Self::Update => "update.jsonl",
            Self::Window => "window.jsonl",
            Self::Crash => "crash.jsonl",
        }
    }
}

#[derive(Clone)]
struct LogConfig {
    mode: LogMode,
    dir: PathBuf,
}

struct PendingRecord {
    ts: String,
    level: LogLevel,
    category: LogCategory,
    event: String,
    data: Value,
}

struct LoggerHandle {
    tx: SyncSender<PendingRecord>,
    dir: PathBuf,
}

struct FileSink {
    path: PathBuf,
    file: Option<BufWriter<File>>,
    bytes: u64,
}

impl FileSink {
    fn open(path: PathBuf) -> std::io::Result<Self> {
        let file = OpenOptions::new().create(true).append(true).open(&path)?;
        let bytes = file.metadata().map(|m| m.len()).unwrap_or(0);
        Ok(Self { path, file: Some(BufWriter::new(file)), bytes })
    }

    fn write_line(&mut self, line: &str) -> std::io::Result<()> {
        let extra = line.len() as u64 + 1;
        if self.bytes + extra > MAX_FILE_BYTES {
            self.rotate()?;
        }
        let Some(file) = self.file.as_mut() else {
            return Ok(());
        };
        file.write_all(line.as_bytes())?;
        file.write_all(b"\n")?;
        self.bytes += extra;
        Ok(())
    }

    fn rotate(&mut self) -> std::io::Result<()> {
        if let Some(mut file) = self.file.take() {
            file.flush()?;
        }
        let file_name = self.path.file_name().and_then(|s| s.to_str()).unwrap_or("app.jsonl");
        let stem = file_name.strip_suffix(".jsonl").unwrap_or(file_name);
        let old = self.path.with_file_name(format!("{stem}.old.jsonl"));
        if old.exists() {
            let _ = fs::remove_file(&old);
        }
        if self.path.exists() {
            fs::rename(&self.path, &old)?;
        }
        let file = OpenOptions::new().create(true).append(true).open(&self.path)?;
        self.file = Some(BufWriter::new(file));
        self.bytes = 0;
        Ok(())
    }

    fn flush(&mut self) {
        if let Some(file) = self.file.as_mut() {
            let _ = file.flush();
        }
    }
}

fn now_iso() -> String {
    let millis = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0);
    let secs = millis.div_euclid(1000);
    let ms = millis.rem_euclid(1000);
    let (days, rest) = (secs.div_euclid(86_400), secs.rem_euclid(86_400));
    let z = days + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z.rem_euclid(146_097);
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let day = doy - (153 * mp + 2) / 5 + 1;
    let month = if mp < 10 { mp + 3 } else { mp - 9 };
    let year = yoe + era * 400 + i64::from(month <= 2);
    format!(
        "{year:04}-{month:02}-{day:02}T{:02}:{:02}:{:02}.{ms:03}Z",
        rest / 3600,
        rest / 60 % 60,
        rest % 60
    )
}

fn stamp_compact() -> String {
    let millis = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0);
    let secs = millis.div_euclid(1000);
    let (days, rest) = (secs.div_euclid(86_400), secs.rem_euclid(86_400));
    let z = days + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z.rem_euclid(146_097);
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let day = doy - (153 * mp + 2) / 5 + 1;
    let month = if mp < 10 { mp + 3 } else { mp - 9 };
    let year = yoe + era * 400 + i64::from(month <= 2);
    format!(
        "{year:04}{month:02}{day:02}-{:02}{:02}{:02}",
        rest / 3600,
        rest / 60 % 60,
        rest % 60
    )
}

fn config_mode(dir: &Path) -> LogMode {
    let from_file = fs::read_to_string(dir.join("log_config.json"))
        .ok()
        .and_then(|text| serde_json::from_str::<Value>(&text).ok())
        .and_then(|value| value.get("mode").and_then(Value::as_str).and_then(LogMode::parse));
    std::env::var("PUDDING_LOG_MODE")
        .ok()
        .and_then(|value| LogMode::parse(&value))
        .or(from_file)
        .unwrap_or(LogMode::Off)
}

/// Initialise the logger once. Returns true when a JSONL session was created.
pub fn init(dir: &Path, app_version: &str) -> bool {
    if LOGGER.get().is_some() {
        return true;
    }
    let config = LogConfig { mode: config_mode(dir), dir: dir.to_path_buf() };
    let _ = CONFIG.set(config.clone());
    if config.mode == LogMode::Off {
        return false;
    }
    let session = format!("{}-{}", stamp_compact(), std::process::id());
    let session_dir = config.dir.join("logs").join(format!("session-{session}"));
    if fs::create_dir_all(&session_dir).is_err() {
        return false;
    }
    let _ = SESSION_DIR.set(session_dir.clone());
    let _ = SESSION_NAME.set(session.clone());
    let manifest = json!({
        "schema": "pudding-log/1",
        "session": session,
        "app": "Pudding",
        "version": app_version,
        "pid": std::process::id(),
        "startedAt": now_iso(),
        "mode": config.mode.as_str(),
        "os": std::env::consts::OS,
        "arch": std::env::consts::ARCH
    });
    if fs::write(session_dir.join("manifest.json"), serde_json::to_string_pretty(&manifest).unwrap_or_default()).is_err() {
        return false;
    }
    let (tx, rx) = mpsc::sync_channel(QUEUE_CAPACITY);
    let handle = LoggerHandle { tx, dir: config.dir.clone() };
    if LOGGER.set(handle).is_err() {
        return false;
    }
    let _ = std::thread::Builder::new()
        .name("pudding-log".into())
        .spawn(move || writer_loop(rx, session_dir, session));
    true
}

/// The active mode; useful for diagnostics and for the future settings UI.
pub fn mode() -> LogMode {
    CONFIG.get().map(|c| c.mode).unwrap_or(LogMode::Off)
}

pub fn dropped_events() -> u64 {
    DROPPED.load(Ordering::Relaxed)
}

/// PUDDING-FORK[F037] Directory of the log session that is running, if logging is on. The browser
/// argument builder uses it to point Chromium's own verbose log at the same folder as app.jsonl.
pub fn session_dir() -> Option<PathBuf> {
    SESSION_DIR.get().cloned()
}

/// Snapshot for the settings page. `mode` is what this process is logging at; `configured`
/// is what the next launch will use after the user changes it.
pub fn status() -> Value {
    let config = CONFIG.get();
    let logs_dir = config.map(|c| c.dir.join("logs"));
    json!({
        "mode": config.map(|c| c.mode.as_str()).unwrap_or("off"),
        "configured": config.map(|c| config_mode(&c.dir).as_str()).unwrap_or("off"),
        "session": SESSION_NAME.get().cloned().unwrap_or_default(),
        "dir": logs_dir.map(|p| p.to_string_lossy().to_string()).unwrap_or_default(),
        "sessionDir": SESSION_DIR.get().map(|p| p.to_string_lossy().to_string()).unwrap_or_default(),
        "dropped": dropped_events(),
    })
}

/// Persist a mode for the next launch. The active writer keeps its current mode until then.
pub fn set_config_mode(mode: &str) -> bool {
    let Some(config) = CONFIG.get() else {
        return false;
    };
    let Some(mode) = LogMode::parse(mode) else {
        return false;
    };
    let _ = fs::create_dir_all(&config.dir);
    fs::write(
        config.dir.join("log_config.json"),
        serde_json::to_string_pretty(&json!({ "mode": mode.as_str() })).unwrap_or_default(),
    )
    .is_ok()
}

/// Open the logs folder in Explorer/Finder.
pub fn open_logs() -> bool {
    let Some(config) = CONFIG.get() else {
        return false;
    };
    let dir = config.dir.join("logs");
    let _ = fs::create_dir_all(&dir);
    #[cfg(windows)]
    {
        std::process::Command::new("explorer").arg(&dir).spawn().is_ok()
    }
    #[cfg(not(windows))]
    {
        std::process::Command::new("open").arg(&dir).spawn().is_ok()
    }
}

/// Zip the current session into `<session>/export.zip` without adding a zip crate.
pub fn export_logs() -> Value {
    let Some(session_dir) = SESSION_DIR.get() else {
        return json!({ "ok": false, "error": "诊断日志未启用" });
    };
    let archive = session_dir.join("export.zip");
    if archive.exists() {
        let _ = fs::remove_file(&archive);
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        fn ps_quote(path: &Path) -> String {
            path.to_string_lossy().replace('\'', "''")
        }
        let pattern = session_dir.join("*");
        let script = format!(
            "Compress-Archive -Path '{}' -DestinationPath '{}' -Force",
            ps_quote(&pattern),
            ps_quote(&archive)
        );
        match std::process::Command::new("powershell")
            .args(["-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden", "-Command", &script])
            .creation_flags(0x0800_0000) // CREATE_NO_WINDOW
            .output()
        {
            Ok(output) if output.status.success() => {
                json!({ "ok": true, "path": archive.to_string_lossy() })
            }
            Ok(output) => json!({
                "ok": false,
                "error": String::from_utf8_lossy(&output.stderr).to_string()
            }),
            Err(error) => json!({ "ok": false, "error": error.to_string() }),
        }
    }
    #[cfg(not(windows))]
    {
        json!({ "ok": false, "error": "Windows only" })
    }
}

/// Append one structured event. Safe from any thread; never blocks the caller.
pub fn log_event(level: LogLevel, category: LogCategory, event: &str, data: Value) {
    let Some(config) = CONFIG.get() else {
        return;
    };
    if level.rank() > config.mode.max_rank() {
        return;
    }
    if let Some(logger) = LOGGER.get() {
        let record = PendingRecord { ts: now_iso(), level, category, event: event.to_string(), data };
        match logger.tx.try_send(record) {
            Ok(()) => {}
            Err(TrySendError::Full(record)) => {
                DROPPED.fetch_add(1, Ordering::Relaxed);
                if record.level == LogLevel::Error {
                    legacy_write(&logger.dir, &format!("[\"logging-queue-full\"] {}", record.event));
                }
            }
            Err(TrySendError::Disconnected(record)) => {
                if record.level == LogLevel::Error {
                    legacy_write(&logger.dir, &format!("[\"logging-disconnected\"] {}", record.event));
                }
            }
        }
    } else if level == LogLevel::Error {
        legacy_write(&config.dir, &format!("[\"logging-init-failed\"] {event}"));
    }
}

/// Receive a batch from the web side. The frontend only sends already-aggregated events.
pub fn log_frontend_batch(events: Vec<Value>) {
    for item in events {
        let level = item
            .get("level")
            .and_then(Value::as_str)
            .and_then(LogLevel::parse)
            .unwrap_or(LogLevel::Info);
        let category = item
            .get("cat")
            .and_then(Value::as_str)
            .and_then(LogCategory::parse)
            .unwrap_or(LogCategory::Web);
        let event = item.get("event").and_then(Value::as_str).unwrap_or("frontend");
        let data = item.get("data").cloned().unwrap_or_else(|| item.clone());
        log_event(level, category, event, data);
    }
}

fn legacy_write(dir: &Path, text: &str) {
    let _ = fs::create_dir_all(dir);
    let path = dir.join("log.txt");
    if fs::metadata(&path).is_ok_and(|m| m.len() > 1 << 20) {
        let _ = fs::rename(&path, dir.join("log.old.txt"));
    }
    if let Ok(mut file) = OpenOptions::new().create(true).append(true).open(path) {
        let _ = writeln!(file, "{} {text}", now_iso());
    }
}

fn writer_loop(rx: Receiver<PendingRecord>, session_dir: PathBuf, session: String) {
    let mut sinks: HashMap<LogCategory, FileSink> = HashMap::new();
    let mut seq = 0u64;
    let mut last_flush = Instant::now();
    loop {
        match rx.recv_timeout(Duration::from_millis(250)) {
            Ok(record) => {
                seq += 1;
                let line = record_json(&record, seq, &session);
                let path = session_dir.join(record.category.file_name());
                if !sinks.contains_key(&record.category) {
                    if let Ok(sink) = FileSink::open(path) {
                        sinks.insert(record.category, sink);
                    }
                }
                if let Some(sink) = sinks.get_mut(&record.category) {
                    let _ = sink.write_line(&line);
                }
            }
            Err(mpsc::RecvTimeoutError::Timeout) => {
                if last_flush.elapsed() >= FLUSH_INTERVAL {
                    for sink in sinks.values_mut() {
                        sink.flush();
                    }
                    last_flush = Instant::now();
                }
            }
            Err(mpsc::RecvTimeoutError::Disconnected) => {
                for sink in sinks.values_mut() {
                    sink.flush();
                }
                break;
            }
        }
    }
}

fn record_json(record: &PendingRecord, seq: u64, session: &str) -> String {
    json!({
        "ts": record.ts,
        "seq": seq,
        "session": session,
        "level": record.level.as_str(),
        "cat": record.category.as_str(),
        "event": record.event,
        "data": record.data
    })
    .to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_modes() {
        assert_eq!(LogMode::parse("off"), Some(LogMode::Off));
        assert_eq!(LogMode::parse("STANDARD"), Some(LogMode::Standard));
        assert_eq!(LogMode::parse("diagnostic"), Some(LogMode::Diagnostic));
        assert_eq!(LogMode::parse("quiet"), None);
    }

    #[test]
    fn parses_levels_and_orders_them() {
        assert_eq!(LogLevel::parse("warn"), Some(LogLevel::Warn));
        assert_eq!(LogLevel::parse("trace"), Some(LogLevel::Trace));
        assert_eq!(LogLevel::parse("verbose"), None);
        assert!(LogLevel::Error.rank() < LogLevel::Warn.rank());
        assert!(LogLevel::Warn.rank() < LogLevel::Info.rank());
        assert!(LogLevel::Info.rank() < LogLevel::Debug.rank());
        assert!(LogLevel::Debug.rank() < LogLevel::Trace.rank());
    }

    #[test]
    fn record_has_the_documented_shape() {
        let record = PendingRecord {
            ts: "2026-01-02T03:04:05.006Z".into(),
            level: LogLevel::Info,
            category: LogCategory::App,
            event: "started".into(),
            data: json!({"version": "0.0.7-beta.1"}),
        };
        let text = record_json(&record, 7, "20260102-030405-1234");
        let value: Value = serde_json::from_str(&text).unwrap();
        assert_eq!(value["ts"], "2026-01-02T03:04:05.006Z");
        assert_eq!(value["seq"], 7);
        assert_eq!(value["session"], "20260102-030405-1234");
        assert_eq!(value["level"], "info");
        assert_eq!(value["cat"], "app");
        assert_eq!(value["event"], "started");
        assert_eq!(value["data"]["version"], "0.0.7-beta.1");
    }

    #[test]
    fn categories_use_expected_files() {
        assert_eq!(LogCategory::App.file_name(), "app.jsonl");
        assert_eq!(LogCategory::Perf.file_name(), "perf.jsonl");
        assert_eq!(LogCategory::Web.file_name(), "web.jsonl");
        assert_eq!(LogCategory::Crash.file_name(), "crash.jsonl");
    }

    #[test]
    fn parses_frontend_categories() {
        assert_eq!(LogCategory::parse("perf"), Some(LogCategory::Perf));
        assert_eq!(LogCategory::parse("CRASH"), Some(LogCategory::Crash));
        assert_eq!(LogCategory::parse("nonsense"), None);
    }
}
