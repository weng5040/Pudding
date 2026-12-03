// The Windows host for the web scene in ../web. Mirrors the mac build's mac/App.swift and
// mac/AppMenu.swift: a transparent, click-through floating window reports the pointer to the page,
// forwards global keyboard and mouse input, and offers the same tray menu. The page is drawn by
// the system WebView2, so the app ships no browser of its own. tauri-plugin-updater handles updates.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod autostart;
mod elevate;
#[cfg_attr(not(windows), allow(dead_code))]
mod hook;
mod hotkey;
#[cfg_attr(not(windows), allow(dead_code))]
mod keymap;
mod logging;
mod perf;
mod store;

use std::collections::HashMap;
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc::{self, RecvTimeoutError};
use std::sync::{Arc, Mutex, MutexGuard, OnceLock};
use std::thread;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

use serde_json::{json, Value};
use tauri::image::Image;
use tauri::menu::{CheckMenuItem, IsMenuItem, Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::webview::PageLoadEvent;
use tauri::{
    AppHandle, LogicalSize, Manager, PhysicalPosition, RunEvent, Webview, WebviewUrl, WebviewWindow,
    WebviewWindowBuilder, Wry,
};
use tauri_plugin_updater::{Update, UpdaterExt};

use autostart::Mode;
use hook::{Button, Input};
use logging::{LogCategory, LogLevel};
use store::Store;

const DESIGN: (f64, f64) = (360.0, 368.0); // mac/App.swift designSize at scale 1
const PANEL: &str = "panel";
const SETTINGS: &str = "settings";
const STATS: &str = "stats";
const CUSTOM: &str = "custom";
/// Every webview gets the same arguments, since they share one data folder: WebView2's own
/// defaults, plus letting the purr (Web Audio) start without a click on the page.
///
/// PUDDING-BASELINE[PR46-REVERT] Performance tuning is stripped back to the original KeyCat
/// arguments and frame pacing were removed for a clean baseline while the renderer CPU jump was
/// F024's background-work trims (`Translate,BackForwardCache,MediaRouter,OptimizationHints`,
/// `--disable-background-networking`, `--disable-sync`, `--disable-extensions`,
/// `--disable-gpu-shader-disk-cache`) and its 48 MB V8 heap cap; F037's occlusion/backgrounding
/// mitigation flags. What stays is the original `--autoplay-policy` (needed for the purr) and
/// F037's `chrome.log` logging below, which is observation, not tuning.
/// These must stay identical for every webview in the same WebView2 data folder, or Windows
/// rejects later windows with 0x8007139F.
const BROWSER_FEATURE_SWITCHES: &str = "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --autoplay-policy=no-user-gesture-required";

/// PUDDING-FORK[F024] V8 old-space cap. F024 originally shipped 48 MB, which is below what this
/// page actually keeps live (~45 MB of `total` heap with ~20 MB used), so V8 ran major GCs back to
/// back once the cap was reached: renderer CPU jumped from ~30% to 250–390% and stayed there while
/// frame rate, drawcalls and geometry were unchanged. 128 MB leaves headroom while still being a
/// quarter of Chromium's default.
const V8_HEAP_MB: u32 = 128;

/// PUDDING-FORK[F024] Background-work trims, restored after the heap-cap bisect cleared them.
const BACKGROUND_TRIMS: &str = " --disable-background-networking --disable-sync --disable-extensions --disable-gpu-shader-disk-cache";

/// PUDDING-FORK[F037] Build the per-webview browser arguments. Two things are appended at runtime:
/// Chromium's own verbose log, so a GPU->software fallback leaves a reason in `chrome.log` next to
/// `perf.jsonl`; and an optional `PUDDING_BROWSER_EXTRA` escape hatch so a mitigation flag can be
/// A/B tested without a rebuild. The result must stay identical across every webview of one launch,
/// or Windows refuses the later windows with 0x8007139F.
fn browser_args() -> String {
    let mut args = String::from(BROWSER_FEATURE_SWITCHES);
    // `--disable-features` may only appear once per launch (Chromium keeps the last occurrence),
    // so the extra feature names are merged into the existing switch instead of being appended.
    args = args.replacen(
        "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection",
        "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection,Translate,BackForwardCache,MediaRouter,OptimizationHints",
        1,
    );
    args.push_str(BACKGROUND_TRIMS);
    let heap_mb = std::env::var("PUDDING_HEAP_MB")
        .ok()
        .and_then(|value| value.trim().parse::<u32>().ok())
        .filter(|value| *value >= 8)
        .unwrap_or(V8_HEAP_MB);
    args.push_str(&format!(" --js-flags=--max-old-space-size={heap_mb}"));
    // PUDDING-FORK[F037] `chrome.log` is opt-in via `PUDDING_CHROME_LOG=1`.
    //
    // `--enable-logging=file` is enough to keep Chrome from allocating a console, but not enough
    // for WebView2: `msedgewebview2.exe` calls AllocConsole() for its stderr as soon as it sees
    // `--enable-logging` in any form, so `=file` only adds the file and still leaves a black
    // console window next to the cat. Since the log is a debugging aid, not something a normal
    // run needs, it stays off unless asked for.
    if let Some(dir) = chrome_log_dir() {
        let log = dir.join("chrome.log");
        args.push_str(" --enable-logging=file --v=1");
        args.push_str(&format!(" --log-file={}", log.display()));
    }
    if let Ok(extra) = std::env::var("PUDDING_BROWSER_EXTRA") {
        let extra = extra.trim();
        if !extra.is_empty() {
            args.push(' ');
            args.push_str(extra);
        }
    }
    args
}

/// PUDDING-FORK[F037] Where `chrome.log` should go, or `None` when Chromium logging is off.
///
/// Chromium logging is opt-in: set `PUDDING_CHROME_LOG=1` in the environment before launching.
/// Anything else (unset, `0`, empty) keeps it off, because a WebView2 browser process always
/// allocates a console window for its stderr when logging is on, and a desktop pet should not
/// open a black console next to itself.
fn chrome_log_dir() -> Option<std::path::PathBuf> {
    let wanted = std::env::var("PUDDING_CHROME_LOG")
        .map(|value| {
            let value = value.trim().to_ascii_lowercase();
            value == "1" || value == "true" || value == "yes" || value == "on"
        })
        .unwrap_or(false);
    if !wanted {
        return None;
    }
    logging::session_dir()
}

/// PUDDING-FORK[F025] Ask WebView2 for its official low-memory target level. This tells
/// Chromium/V8/Blink/Skia to shed idle caches more aggressively; older WebView2 runtimes
/// simply do not expose ICoreWebView2_19, in which case this is a no-op.
#[cfg(windows)]
fn apply_low_memory(window: &WebviewWindow) {
    let _ = window.with_webview(|webview| {
        use webview2_com::Microsoft::Web::WebView2::Win32::{
            ICoreWebView2_19, COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW,
        };
        use windows_core::Interface;
        unsafe {
            if let Ok(core) = webview.controller().CoreWebView2() {
                if let Ok(wv19) = core.cast::<ICoreWebView2_19>() {
                    let _ = wv19.SetMemoryUsageTargetLevel(COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW);
                }
            }
        }
    });
}

#[cfg(not(windows))]
fn apply_low_memory(_window: &WebviewWindow) {}

/// PUDDING-FORK[F037] Ask WebView2 for the browser process id once the window exists. The perf
/// sampler uses it to rebuild the helper tree even when Windows reparented it to explorer.exe.
#[cfg(windows)]
fn remember_browser_pid(window: &WebviewWindow) {
    let _ = window.with_webview(|webview| unsafe {
        if let Ok(core) = webview.controller().CoreWebView2() {
            let mut pid = 0u32;
            if core.BrowserProcessId(&mut pid).is_ok() && pid != 0 {
                BROWSER_PID.store(pid, Ordering::Relaxed);
            }
        }
    });
}

#[cfg(not(windows))]
fn remember_browser_pid(_window: &WebviewWindow) {}

#[cfg(windows)]
pub(crate) fn browser_pid() -> u32 {
    BROWSER_PID.load(Ordering::Relaxed)
}

/// PUDDING-FORK[F036] Generic page-level DevTools call. WebView2 exposes the *page* target only,
/// so `SystemInfo.getInfo` (the chrome://gpu answer) is refused with "only supported on the
/// browser target". What the page target does answer is the `Performance` domain, and its
/// counters separate main-thread script work from compositor/raster work: if `ScriptDuration`
/// stays flat while process CPU jumps, the time is spent outside JavaScript.
#[cfg(windows)]
fn cdp_call(app: &AppHandle, method: &str, parameters: &str) -> Result<Value, String> {
    let window = app.get_webview_window(PANEL).ok_or("panel missing")?;
    let (tx, rx) = mpsc::channel::<Result<String, String>>();
    let method = method.to_string();
    let parameters = parameters.to_string();
    window
        .with_webview(move |webview| {
            use webview2_com::CallDevToolsProtocolMethodCompletedHandler;
            use windows_core::HSTRING;
            unsafe {
                let Ok(core) = webview.controller().CoreWebView2() else {
                    let _ = tx.send(Err("CoreWebView2 unavailable".to_string()));
                    return;
                };
                let handler_tx = tx.clone();
                let handler = CallDevToolsProtocolMethodCompletedHandler::create(Box::new(
                    move |result: windows_core::Result<()>, body: String| {
                        let _ = handler_tx.send(match result {
                            Ok(()) => Ok(body),
                            Err(error) => Err(format!("{error}")),
                        });
                        Ok(())
                    },
                ));
                let method = HSTRING::from(method.as_str());
                let parameters = HSTRING::from(parameters.as_str());
                if let Err(error) =
                    core.CallDevToolsProtocolMethod(&method, &parameters, &handler)
                {
                    let _ = tx.send(Err(format!("{error}")));
                }
            }
        })
        .map_err(|error| format!("{error}"))?;
    let body = rx
        .recv_timeout(Duration::from_secs(5))
        .map_err(|error| format!("{error}"))??;
    let reply: Value =
        serde_json::from_str(&body).map_err(|error| format!("invalid reply: {error}"))?;
    // PUDDING-FORK[F036] WebView2 hands back the result object itself, not the
    // `{"id":..,"result":..}` envelope of a raw DevTools socket. Accept both so a future
    // runtime change cannot silently turn every probe into `null`.
    if let Some(error) = reply.get("error") {
        return Err(error["message"]
            .as_str()
            .unwrap_or("DevTools error")
            .to_string());
    }
    Ok(match reply.get("result") {
        Some(inner) => inner.clone(),
        None => reply,
    })
}

#[cfg(not(windows))]
fn cdp_call(_app: &AppHandle, _method: &str, _parameters: &str) -> Result<Value, String> {
    Err("unsupported".to_string())
}

/// PUDDING-FORK[F036] Flatten `Performance.getMetrics` into `{name: value}`. Chromium reports
/// every metric as `{name, value}` and only after `Performance.enable`; before that the array is
/// empty, which would look like a healthy idle renderer instead of a broken probe.
fn metrics_to_map(result: &Value) -> serde_json::Map<String, Value> {
    let mut metrics = serde_json::Map::new();
    if let Some(list) = result["metrics"].as_array() {
        for entry in list {
            if let (Some(name), Some(value)) = (
                entry["name"].as_str(),
                entry["value"].as_f64(),
            ) {
                metrics.insert(name.to_string(), json!((value * 1000.0).round() / 1000.0));
            }
        }
    }
    metrics
}

/// PUDDING-FORK[F036] One renderer sample per minute: main-thread/script/raster counters plus
/// heap and DOM size. The deltas between consecutive samples are what the log reader needs, so
/// the raw cumulative values are kept verbatim and never smoothed here.
fn renderer_probe(app: &AppHandle, performance_ready: bool) -> Value {
    let mut data = json!({
        "performanceReady": performance_ready,
    });
    if performance_ready {
        match cdp_call(app, "Performance.getMetrics", "{}") {
            Ok(result) => {
                data["metrics"] = Value::Object(metrics_to_map(&result));
            }
            Err(error) => {
                data["metricsError"] = json!(error);
            }
        }
    }
    match cdp_call(app, "Runtime.getHeapUsage", "{}") {
        Ok(result) => data["heap"] = result,
        Err(error) => data["heapError"] = json!(error),
    }
    match cdp_call(app, "Memory.getDOMCounters", "{}") {
        Ok(result) => data["dom"] = result,
        Err(error) => data["domError"] = json!(error),
    }
    // PUDDING-FORK[F037] Layout/compositor viewport: a sudden change here (or a scroll offset that
    // keeps moving) means something is re-laying-out or re-rasterising the page every frame.
    match cdp_call(app, "Page.getLayoutMetrics", "{}") {
        Ok(result) => data["layout"] = result,
        Err(error) => data["layoutError"] = json!(error),
    }
    data
}

/// PUDDING-FORK[F036] Enable the Performance domain once, then sample every minute. A failed
/// enable is logged once so a run cannot silently produce an empty metrics map forever.
fn start_renderer_probes(app: &AppHandle) {
    let app = app.clone();
    thread::spawn(move || {
        thread::sleep(Duration::from_secs(10));
        // PUDDING-FORK[F037] The controller is not guaranteed to exist right after build(), so
        // ask again here where the page has certainly loaded.
        if let Some(window) = app.get_webview_window(PANEL) {
            remember_browser_pid(&window);
            logging::log_event(
                LogLevel::Info,
                LogCategory::Perf,
                "webview_browser_pid",
                json!({ "pid": browser_pid() }),
            );
        }
        let mut performance_ready = false;
        match cdp_call(&app, "Performance.enable", "{}") {
            Ok(_) => performance_ready = true,
            Err(error) => logging::log_event(
                LogLevel::Warn,
                LogCategory::Perf,
                "renderer_probe_unavailable",
                json!({ "error": error }),
            ),
        }
        // `SystemInfo.getInfo` needs the browser target and is expected to fail on WebView2.
        // Record the refusal once so the log explains why GPU feature status cannot be read.
        if let Err(error) = cdp_call(&app, "SystemInfo.getInfo", "{}") {
            logging::log_event(
                LogLevel::Info,
                LogCategory::Perf,
                "system_info_unavailable",
                json!({ "error": error }),
            );
        }
        loop {
            logging::log_event(
                LogLevel::Info,
                LogCategory::Perf,
                "renderer_probe",
                renderer_probe(&app, performance_ready),
            );
            thread::sleep(Duration::from_secs(60));
        }
    });
}

/// PUDDING-FORK[F037] Window-level state that can make Chromium abandon hardware compositing:
/// DWM cloak, minimise, focus, native visibility and the on-screen rect. If CPU jumps while
/// `dwmCloaked` turns 1 (or `minimized` turns true), the overlay was covered and Chromium is
/// allowed to drop the compositor; if none of that changes, the cause is inside the renderer.
#[cfg(windows)]
fn window_probe(app: &AppHandle) -> Value {
    use windows::Win32::Foundation::{HWND, RECT};
    use windows::Win32::UI::WindowsAndMessaging::{GetWindowRect, IsIconic, IsWindowVisible};

    #[link(name = "dwmapi")]
    extern "system" {
        fn DwmGetWindowAttribute(
            hwnd: isize,
            attribute: u32,
            out: *mut core::ffi::c_void,
            size: u32,
        ) -> i32;
    }
    const DWMWA_CLOAKED: u32 = 14;

    let mut data = json!({});
    let Some(window) = app.get_webview_window(PANEL) else {
        data["panelMissing"] = json!(true);
        return data;
    };
    data["visible"] = json!(window.is_visible().unwrap_or(false));
    data["minimized"] = json!(window.is_minimized().unwrap_or(false));
    data["focused"] = json!(window.is_focused().unwrap_or(false));
    if let (Ok(position), Ok(size)) = (window.outer_position(), window.outer_size()) {
        data["rect"] = json!([position.x, position.y, size.width, size.height]);
    }
    if let Ok(hwnd) = window.hwnd() {
        let handle = HWND(hwnd.0);
        unsafe {
            data["winVisible"] = json!(IsWindowVisible(handle).as_bool());
            data["iconic"] = json!(IsIconic(handle).as_bool());
            let mut rect: RECT = std::mem::zeroed();
            if GetWindowRect(handle, &mut rect).is_ok() {
                data["winRect"] = json!([rect.left, rect.top, rect.right, rect.bottom]);
            }
            let mut cloaked: u32 = 0;
            let status = DwmGetWindowAttribute(
                hwnd.0 as isize,
                DWMWA_CLOAKED,
                &mut cloaked as *mut u32 as *mut core::ffi::c_void,
                std::mem::size_of::<u32>() as u32,
            );
            data["dwmCloaked"] = json!(if status == 0 { cloaked } else { u32::MAX });
        }
    }
    data
}

#[cfg(not(windows))]
fn window_probe(_app: &AppHandle) -> Value {
    json!({})
}

/// PUDDING-FORK[F037] Log the window probe every 30 s so the moment the renderer slows down can be
/// matched against a cloak/minimise/focus change.
fn start_window_probes(app: &AppHandle) {
    let app = app.clone();
    thread::spawn(move || {
        thread::sleep(Duration::from_secs(5));
        loop {
            logging::log_event(
                LogLevel::Info,
                LogCategory::Window,
                "window_probe",
                window_probe(&app),
            );
            thread::sleep(Duration::from_secs(30));
        }
    });
}

/// PUDDING-FORK[F027] Keep WebView2's browser/GPU/renderer helpers in a Job Object so the
/// deep-sleep memory trim can find every child process even when Argus only sampled the main
/// process. KILL_ON_JOB_CLOSE also prevents orphaned msedgewebview2.exe processes.
#[cfg(windows)]
static WINDOWS_JOB_HANDLE: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);

/// PUDDING-FORK[F037] WebView2 can start its browser process through explorer.exe (seen when
/// Pudding itself runs elevated), so the helper tree is not always inside our Job Object and the
/// perf sampler would only see the main process. Remember the browser PID that WebView2 reports
/// and let the sampler walk its children with a Toolhelp snapshot as a fallback.
#[cfg(windows)]
static BROWSER_PID: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(0);

#[cfg(not(windows))]
fn setup_job_object() {}

/// PUDDING-FORK[F029] Shared by the trim path and perf sampler: the Job Object is the only
/// reliable way to see every WebView2 helper, including ones Argus' 20-process cap misses.
#[cfg(windows)]
pub(crate) fn job_process_ids() -> Vec<u32> {
    use windows_sys::Win32::System::JobObjects::{
        JobObjectBasicProcessIdList, QueryInformationJobObject, JOBOBJECT_BASIC_PROCESS_ID_LIST,
    };

    unsafe {
        let raw_job = WINDOWS_JOB_HANDLE.load(Ordering::Relaxed);
        if raw_job == 0 {
            return Vec::new();
        }
        let job = raw_job as windows_sys::Win32::Foundation::HANDLE;
        const MAX_PIDS: usize = 64;
        let header_size = std::mem::size_of::<JOBOBJECT_BASIC_PROCESS_ID_LIST>();
        let buf_len = header_size + MAX_PIDS * std::mem::size_of::<usize>();
        let mut buf = vec![0u8; buf_len];
        let mut returned = 0u32;
        let ok = QueryInformationJobObject(
            job,
            JobObjectBasicProcessIdList,
            buf.as_mut_ptr() as *mut std::ffi::c_void,
            buf_len as u32,
            &mut returned,
        );
        if ok == 0 {
            return Vec::new();
        }
        let list = &*(buf.as_ptr() as *const JOBOBJECT_BASIC_PROCESS_ID_LIST);
        let count = (list.NumberOfProcessIdsInList as usize).min(MAX_PIDS);
        let pids_ptr = std::ptr::addr_of!(list.ProcessIdList) as *const usize;
        let mut pids = Vec::with_capacity(count);
        for i in 0..count {
            let pid = *pids_ptr.add(i) as u32;
            if pid != 0 {
                pids.push(pid);
            }
        }
        pids
    }
}

#[cfg(windows)]
fn setup_job_object() {
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::JobObjects::{
        AssignProcessToJobObject, CreateJobObjectW, JobObjectExtendedLimitInformation,
        SetInformationJobObject, JOBOBJECT_EXTENDED_LIMIT_INFORMATION,
        JOB_OBJECT_LIMIT_BREAKAWAY_OK, JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE,
    };
    use windows_sys::Win32::System::Threading::GetCurrentProcess;

    unsafe {
        let job = CreateJobObjectW(std::ptr::null(), std::ptr::null());
        if job.is_null() {
            return;
        }
        let mut limits: JOBOBJECT_EXTENDED_LIMIT_INFORMATION = std::mem::zeroed();
        limits.BasicLimitInformation.LimitFlags =
            JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE | JOB_OBJECT_LIMIT_BREAKAWAY_OK;
        let configured = SetInformationJobObject(
            job,
            JobObjectExtendedLimitInformation,
            &limits as *const _ as *const std::ffi::c_void,
            std::mem::size_of::<JOBOBJECT_EXTENDED_LIMIT_INFORMATION>() as u32,
        );
        if configured == 0 || AssignProcessToJobObject(job, GetCurrentProcess()) == 0 {
            let _ = CloseHandle(job);
            return;
        }
        WINDOWS_JOB_HANDLE.store(job as usize, Ordering::Relaxed);
    }
}

/// PUDDING-FORK[F027] Periodic trim driver. The frontend only calls `trim_idle_memory` when the cat
/// reaches deep sleep, and with the current frame pacing that path is rare, so the host also trims
/// on its own every 30 s. The 30 s throttle inside `trim_process_tree_working_set` keeps the two
/// sources from fighting each other.
fn start_idle_trim() {
    std::thread::spawn(move || {
        // Give the renderer time to finish its first paint before the first trim.
        std::thread::sleep(std::time::Duration::from_secs(15));
        loop {
            let trimmed = trim_process_tree_working_set(false);
            logging::log_event(
                LogLevel::Info,
                LogCategory::Perf,
                "trim_idle_memory",
                json!({ "trimmed": trimmed, "source": "host" }),
            );
            std::thread::sleep(std::time::Duration::from_secs(30));
        }
    });
}

/// PUDDING-FORK[F027] Ask Windows to return cold WebView2 pages to the OS. This is the same
/// working-set trim KuroCat performs when its cat enters deep sleep; the 30 s throttle keeps it
/// from fighting the renderer while the cat is still waking up.
///
/// PUDDING-FORK[F027] Reachable from two call sites: the frontend's
/// deep-sleep hook and the host's own 30 s driver in `start_idle_trim`.
#[cfg(windows)]
fn trim_process_tree_working_set(force: bool) -> usize {
    use std::sync::atomic::AtomicU64;
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::Threading::{OpenProcess, PROCESS_SET_QUOTA};

    static LAST_TRIM_MS: AtomicU64 = AtomicU64::new(0);
    let now_ms = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0);
    let prev = LAST_TRIM_MS.load(Ordering::Relaxed);
    if !force && now_ms.saturating_sub(prev) < 30_000 {
        return 0;
    }
    LAST_TRIM_MS.store(now_ms, Ordering::Relaxed);

    #[link(name = "kernel32")]
    extern "system" {
        fn SetProcessWorkingSetSize(
            h_process: isize,
            dw_minimum_working_set_size: usize,
            dw_maximum_working_set_size: usize,
        ) -> i32;
    }

    let mut trimmed = 0usize;
    unsafe {
        let self_pid = std::process::id();
        for pid in job_process_ids() {
            if pid == self_pid {
                continue;
            }
            let h = OpenProcess(PROCESS_SET_QUOTA, 0, pid);
            if !h.is_null() {
                if SetProcessWorkingSetSize(h as isize, usize::MAX, usize::MAX) != 0 {
                    trimmed += 1;
                }
                let _ = CloseHandle(h);
            }
        }
    }
    trimmed
}

#[cfg(not(windows))]
fn trim_process_tree_working_set(_force: bool) -> usize {
    0
}

/// PUDDING-BASELINE[PR46-REVERT] F027's working-set trim is disabled for the baseline build.
/// The command stays registered (and still logs) so the frontend call cannot break and the log
/// keeps proving that nothing was trimmed. The Job Object itself is kept: F029's perf sampler
/// needs it to enumerate the WebView2 helpers, which is observation rather than tuning.
#[tauri::command]
async fn trim_idle_memory() {
    #[cfg(windows)]
    {
        let trimmed = trim_process_tree_working_set(true);
        logging::log_event(
            LogLevel::Info,
            LogCategory::Perf,
            "trim_idle_memory",
            json!({ "trimmed": trimmed }),
        );
    }
}

/// Frontend batches already-aggregated events here. This is deliberately fire-and-forget:
/// a logging failure must never make the cat's page fail.
#[tauri::command]
fn log_frontend(events: Vec<Value>) {
    logging::log_frontend_batch(events);
}

const TRAY: &str = "tray";
const DEV: bool = cfg!(debug_assertions);
/// tauri.conf.json `identifier`, which names the app data folder in %APPDATA%.
const IDENTIFIER: &str = "com.weng5040.pudding";
/// Beta builds update by hand; stable builds use tauri-plugin-updater.
const RELEASES_URL: &str = "https://github.com/weng5040/Pudding/releases";

// The web scene talks to its host through `window.webkit.messageHandlers.<name>.postMessage`,
// the WKWebView bridge the mac build uses. Recreate that shape on top of Tauri IPC so the frontend
// can use the same message API on every host. Right-clicks belong to the tray-style menu, not WebView2's own.
const BRIDGE: &str = r#"(() => {
  const handler = channel => ({
    postMessage: message => window.__TAURI_INTERNALS__.invoke('host_message', { channel, message }).catch(() => {}),
  });
  window.webkit = { messageHandlers: { cat: handler('cat'), settings: handler('settings'), stats: handler('stats'), custom: handler('custom') } };
  window.addEventListener('contextmenu', event => event.preventDefault());
})();"#;

/// PUDDING-FORK[F026] The page cannot read environment variables, so the renderer switches are
/// handed over through the initialisation script as `window.__PUDDING_RENDERER`. `web/core.js`
/// reads `lowPower` (F026's `stencil:false` + `powerPreference:'low-power'`) and `dprCap` (the
/// pixel-ratio ceiling). Both are on by default now that the bisect cleared them; setting
/// `PUDDING_RENDERER=plain` restores the upstream renderer for an A/B run without a rebuild.
fn bridge_script() -> String {
    let plain = std::env::var("PUDDING_RENDERER")
        .map(|value| value.trim().eq_ignore_ascii_case("plain"))
        .unwrap_or(false);
    let renderer = json!({ "lowPower": !plain, "dprCap": if plain { 0.0 } else { 1.5 } });
    format!("window.__PUDDING_RENDERER = {};\n{}", renderer, BRIDGE)
}

// MARK: State

#[derive(Clone, PartialEq)]
enum UpdateState {
    Idle,
    Checking,
    Downloading(String, u32),
    Ready(String),
    Current,
    Failed,
    /// Pre-release builds do not use the updater; the settings page links to Releases instead.
    Manual,
}

struct Drag {
    label: &'static str,
    cursor: (f64, f64),
    origin: (i32, i32),
    last: (i32, i32),
}

/// What the host tracks per cat window.
struct Cat {
    page_ready: bool,
    /// The page has sent a message, so its script is running.
    answered: bool,
    hit: String,
    last_cursor: (i32, i32),
}

impl Cat {
    fn new() -> Self {
        Self { page_ready: false, answered: false, hit: "none".into(), last_cursor: (-9999, -9999) }
    }
}

struct Host {
    store: Store,
    hook_ready: bool,
    cats: HashMap<&'static str, Cat>,
    /// The cat being petted, if any.
    petting: Option<&'static str>,
    drag: Option<Drag>,
    pending_delta: (f64, f64),
    last_pointer: Option<(f64, f64)>,
    size_fixes: u32,
    key_events: u64,
    /// Keys the page thinks are down, by hook `id` (see release_lost_keys).
    held: HashMap<u32, Held>,
    last_held_check: Instant,
    /// When Alt went down; the long-press bypass starts its countdown here.
    alt_since: Option<Instant>,
    /// Alt was held long enough while click-through was active.
    alt_taken_over: bool,
    /// Another key was pressed during this Alt hold (Alt+Tab, Alt+F4, AltGr, ...).
    alt_combo: bool,
    autostart: Mode,
    update: UpdateState,
    downloaded: Option<(Update, Vec<u8>)>,
    /// A cat window could not be made, or its page never answered (see watch_page).
    page_failed: bool,
    /// PUDDING-FORK[F046] Why the global show/hide shortcut could not be registered, if it failed.
    hotkey_failed: Option<String>,
}

/// Settings with their defaults applied, the same keys and fallbacks as the mac build.
struct Settings {
    style: String,
    coat: String,
    pattern: String,
    eye: String,
    shine: String,
    collar: String,
    gloves: String,
    blush: bool,
    whiskers: bool,
    /// Colourpoint coats fade into their points, as in 1.0.4, instead of a crisp edge.
    soft_points: bool,
    mouse_cable: bool,
    keyboard_color: String,
    /// Key layout: 64 (current), 87, 96 or 108 keys.
    keyboard_layout: String,
    /// Whether the cat reaches for and reacts to the mouse.
    mouse_cat: bool,
    /// Keyboard offset from the centre of the front paws: "auto" or a number in world units.
    board_shift: Value,
    /// White outline width of the cat, 0 = off, 1 = original, 2 = 200%.
    outline: f64,
    /// Grey outline width of the front arms, 0 = off, 1 = original, 2 = 200%.
    arm_outline: f64,
    /// White outline width of the keyboard, 0 = off, 1 = original, 3 = 300%.
    board_outline: f64,
    /// How see-through the whole picture is, 1 solid.
    opacity: f64,
    /// Fade the whole picture to `hover_opacity` while the pointer is over the cat.
    hover_fade: bool,
    hover_opacity: f64,
    /// Fade in/out duration in milliseconds.
    fade_ms: f64,
    privacy: bool,
    click_through: bool,
    /// Hold Alt while click-through is on to temporarily take clicks back.
    alt_bypass: bool,
    /// How long Alt has to be held before the temporary takeover starts.
    alt_hold_ms: f64,
    run_as_admin: bool,
    sleep_after: f64,
    tune: Value,
    scale: f64,
    sound: bool,
    key_sound: String,
    volume: f64,
    mouse_mirror: bool,
    festival: bool,
    /// PUDDING-FORK[F046] Global show/hide shortcut; off by default.
    hotkey: bool,
    hotkey_combo: String,
    custom_cats: Vec<Value>,
    custom_boards: Vec<Value>,
}

impl Host {
    fn scale(&self) -> f64 {
        self.store.get("catScale").and_then(Value::as_f64).filter(|v| v.is_finite() && *v > 0.3).unwrap_or(0.9)
    }

    fn settings(&self) -> Settings {
        let text = |key: &str, fallback: &str| {
            self.store.get(key).and_then(Value::as_str).unwrap_or(fallback).to_string()
        };
        let number = |key: &str| self.store.get(key).and_then(Value::as_f64).filter(|v| v.is_finite());
        let coat = text("coat", "black");
        let keyboard_layout = text("keyboardLayout", "64");
        let pattern = self
            .store
            .get(&format!("pattern.{coat}"))
            .or_else(|| self.store.get("pattern"))
            .and_then(Value::as_str)
            .unwrap_or("auto")
            .to_string();
        Settings {
            style: text("style", "2d"),
            pattern,
            eye: text("eyeColor", "auto"),
            shine: text("eyeShine", "classic"),
            collar: text("collar", "none"),
            gloves: text("gloves", "auto"),
            blush: self.store.get("blush") == Some(&Value::Bool(true)),
            whiskers: self.store.get("whiskers") != Some(&Value::Bool(false)),
            soft_points: self.store.get("softPoints") != Some(&Value::Bool(false)),
            mouse_cable: self.store.get("mouseCable") != Some(&Value::Bool(false)),
            keyboard_color: text("keyboardColor", "cream"),
            keyboard_layout: match keyboard_layout.as_str() {
                "87" => "87".to_string(),
                "96" => "96".to_string(),
                "108" => "108".to_string(),
                _ => "64".to_string(),
            },
            mouse_cat: self.store.get("mouseCat") != Some(&Value::Bool(false)),
            board_shift: self
                .store
                .get("boardShift")
                .filter(|v| v.is_number() || v.as_str() == Some("auto"))
                .cloned()
                .unwrap_or_else(|| json!("auto")),
            outline: number("outline").filter(|v| (0.0..=2.0).contains(v)).unwrap_or(1.0),
            arm_outline: number("armOutline").filter(|v| (0.0..=2.0).contains(v)).unwrap_or(1.0),
            board_outline: number("boardOutline").filter(|v| (0.0..=3.0).contains(v)).unwrap_or(1.0),
            opacity: number("opacity").filter(|v| (0.3..=1.0).contains(v)).unwrap_or(1.0),
            hover_fade: self.store.get("hoverFade") == Some(&Value::Bool(true)),
            hover_opacity: number("hoverOpacity").filter(|v| (0.0..=1.0).contains(v)).unwrap_or(0.55),
            fade_ms: number("fadeMs").filter(|v| (100.0..=2000.0).contains(v)).unwrap_or(300.0),
            privacy: self.store.get("privacy") == Some(&Value::Bool(true)),
            click_through: self.store.get("clickThrough") == Some(&Value::Bool(true)),
            alt_bypass: self.store.get("altBypass") == Some(&Value::Bool(true)),
            alt_hold_ms: number("altHoldMs").filter(|v| (500.0..=30000.0).contains(v)).unwrap_or(3000.0),
            run_as_admin: self.store.get("runAsAdmin") == Some(&Value::Bool(true)),
            sleep_after: number("sleepAfter").unwrap_or(60.0),
            tune: self.store.get("tune").filter(|v| v.is_object()).cloned().unwrap_or_else(|| json!({})),
            scale: self.scale(),
            sound: self.store.get("sound") == Some(&Value::Bool(true)),
            key_sound: text("keySound", "off"),
            volume: number("volume").filter(|v| (0.0..=1.0).contains(v)).unwrap_or(0.6),
            mouse_mirror: self.store.get("mouseMirror") == Some(&Value::Bool(true)),
            festival: self.store.get("festival") != Some(&Value::Bool(false)),
            // PUDDING-FORK[F046] 全局显示/隐藏快捷键，默认关闭，避免占用系统组合键。
            hotkey: self.store.get("hotkey") == Some(&Value::Bool(true)),
            hotkey_combo: text("hotkeyCombo", hotkey::DEFAULT_COMBO),
            custom_cats: self.store.get("customCats").and_then(Value::as_array).cloned().unwrap_or_default(),
            custom_boards: self.store.get("customBoards").and_then(Value::as_array).cloned().unwrap_or_default(),
            coat,
        }
    }
}

fn host(app: &AppHandle) -> MutexGuard<'_, Host> {
    app.state::<Mutex<Host>>().inner().lock().unwrap_or_else(|poisoned| poisoned.into_inner())
}

fn panel(app: &AppHandle) -> Option<WebviewWindow> {
    app.get_webview_window(PANEL)
}

/// The cat window that exists.
fn panels(app: &AppHandle) -> Vec<(&'static str, WebviewWindow)> {
    app.get_webview_window(PANEL).map(|w| (PANEL, w)).into_iter().collect()
}

/// PUDDING-FORK[F046] 显示/隐藏所有猫窗口。菜单项与全局快捷键都走这里，菜单文字随之刷新。
fn toggle_visible(app: &AppHandle) {
    let show = !panel(app).and_then(|panel| panel.is_visible().ok()).unwrap_or(false);
    for (_, window) in panels(app) {
        let _ = if show { window.show() } else { window.hide() };
    }
    rebuild_menu(app);
}

fn cat_label(label: &str) -> Option<&'static str> {
    (label == PANEL).then_some(PANEL)
}

/// Prefix of a cat's own keys in the store (position, coat).
fn prefix(_label: &str) -> &'static str {
    ""
}

// MARK: Logging

static DATA_DIR: OnceLock<PathBuf> = OnceLock::new();

fn data_dir() -> PathBuf {
    DATA_DIR.get().cloned().unwrap_or_else(std::env::temp_dir)
}

/// UTC time as ISO 8601, like JavaScript's `toISOString` without the milliseconds.
fn timestamp() -> String {
    let secs = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0) as i64;
    let (days, rest) = (secs.div_euclid(86_400), secs.rem_euclid(86_400));
    // Days since 1970-01-01 to a civil date (Howard Hinnant's algorithm).
    let z = days + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z.rem_euclid(146_097);
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let day = doy - (153 * mp + 2) / 5 + 1;
    let month = if mp < 10 { mp + 3 } else { mp - 9 };
    let year = yoe + era * 400 + i64::from(month <= 2);
    format!("{year:04}-{month:02}-{day:02}T{:02}:{:02}:{:02}Z", rest / 3600, rest / 60 % 60, rest % 60)
}

fn log(text: &str) {
    // Keep the old log.txt for crash triage and compatibility with existing tooling.
    logging::log_event(LogLevel::Info, LogCategory::App, "legacy", json!({ "message": text }));
    // Logging must never take the app down.
    let dir = data_dir();
    let _ = fs::create_dir_all(&dir);
    let path = dir.join("log.txt");
    // Past 1 MB the log moves to log.old.txt, replacing the one before, so the two stay small.
    if fs::metadata(&path).is_ok_and(|meta| meta.len() > 1 << 20) {
        let _ = fs::rename(&path, dir.join("log.old.txt"));
    }
    if let Ok(mut file) = OpenOptions::new().create(true).append(true).open(&path) {
        let _ = writeln!(file, "{} {text}", timestamp());
    }
}

// MARK: Page

/// Input and anything else every cat should hear.
fn js(app: &AppHandle, script: &str) {
    for (label, _) in panels(app) {
        js_to(app, label, script);
    }
}

fn js_to(app: &AppHandle, label: &str, script: &str) {
    if !host(app).cats.get(label).is_some_and(|cat| cat.page_ready) {
        return;
    }
    if let Some(window) = app.get_webview_window(label) {
        let _ = window.eval(script);
    }
}

fn custom_item(list: &[Value], value: &str) -> Option<Value> {
    let id = value.strip_prefix("custom:")?;
    list.iter().find(|item| item.get("id").and_then(Value::as_str) == Some(id)).cloned()
}

fn options(app: &AppHandle, _label: &str) -> Value {
    let (s, alt_active) = {
        let h = host(app);
        (h.settings(), h.alt_taken_over)
    };
    let custom_cat = custom_item(&s.custom_cats, &s.coat);
    let custom_board = custom_item(&s.custom_boards, &s.keyboard_color);
    json!({
        "style": s.style,
        "coat": if custom_cat.is_some() { "custom" } else { s.coat.as_str() },
        "custom": custom_cat,
        "pattern": if !s.coat.starts_with("custom:") { s.pattern.as_str() } else { "auto" },
        "eye": s.eye,
        "shine": s.shine,
        "blush": s.blush,
        "whiskers": s.whiskers,
        "collar": s.collar,
        "softPoints": s.soft_points,
        "gloves": s.gloves,
        "cable": s.mouse_cable,
        "board": if custom_board.is_some() { "custom" } else { s.keyboard_color.as_str() },
        "boardCustom": custom_board,
        "keyboardLayout": s.keyboard_layout,
        // PUDDING-FORK[F019] 猫抓鼠标开关与键盘相对两脚中点的偏移。
        "mouseCat": s.mouse_cat,
        "boardShift": s.board_shift,
        // PUDDING-FORK[F020] 猫与键盘的白边宽度，0 为完全关闭。
        "outline": s.outline,
        "armOutline": s.arm_outline,
        "boardOutline": s.board_outline,
        "opacity": s.opacity,
        "hoverFade": s.hover_fade,
        "hoverOpacity": s.hover_opacity,
        "fadeMs": s.fade_ms,
        // PUDDING-FORK[F017] Alt 接管状态随 options 下发，前端据此显示气泡并压制 hover fade。
        "altActive": alt_active,
        "privacy": s.privacy,
        "sleepAfter": if s.sleep_after > 0.0 { s.sleep_after } else { 1e9 },
        "tune": s.tune,
        "sound": s.sound,
        "keySound": s.key_sound,
        "volume": s.volume,
        "mouseMirror": s.mouse_mirror,
        "festival": s.festival,
        "persist": true,
    })
}

fn push_options(app: &AppHandle) {
    for (label, _) in panels(app) {
        push_options_to(app, label);
    }
}

fn push_options_to(app: &AppHandle, label: &str) {
    let script = format!("cat.options({})", options(app, label));
    js_to(app, label, &script);
}

/// What the cat remembers (web/life.js), as the page posted it.
fn memory(app: &AppHandle) -> Value {
    host(app).store.get("memory").filter(|v| v.is_object()).cloned().unwrap_or(Value::Null)
}

fn on_page_ready(app: &AppHandle, label: &'static str) {
    let first = {
        let mut h = host(app);
        let cat = h.cats.entry(label).or_insert_with(Cat::new);
        let first = !cat.page_ready;
        cat.page_ready = true;
        first && label == PANEL
    };
    log(&format!("page loaded for {label}"));
    logging::log_event(
        LogLevel::Info,
        LogCategory::Window,
        "page_ready",
        json!({ "label": label, "first": first }),
    );
    // The main cat keeps the memory; hand it over before anything else happens.
    if label == PANEL {
        js_to(app, label, &format!("cat.memory({})", memory(app)));
    }
    push_options_to(app, label);
    if first {
        start_status_reports(app);
    }
}

// MARK: Window

fn window_size(scale: f64) -> LogicalSize<f64> {
    LogicalSize::new((DESIGN.0 * scale).round(), (DESIGN.1 * scale).round())
}

fn saved_origin(app: &AppHandle, label: &str) -> Option<PhysicalPosition<i32>> {
    let (x, y) = {
        let h = host(app);
        let p = prefix(label);
        (h.store.get(&format!("{p}originX"))?.as_f64()?, h.store.get(&format!("{p}originY"))?.as_f64()?)
    };
    let (x, y) = (x as i32, y as i32);
    // Only if an 80 px corner of the cat would still land on a connected screen.
    let visible = app.available_monitors().unwrap_or_default().iter().any(|monitor| {
        let (pos, size) = (monitor.position(), monitor.size());
        x < pos.x + size.width as i32 && pos.x < x + 80 && y < pos.y + size.height as i32 && pos.y < y + 80
    });
    visible.then(|| PhysicalPosition::new(x, y))
}

/// Bottom-right of the primary screen's work area (the taskbar is excluded), like the mac build.
/// PUDDING-FORK[F045] 上游这里还有一段「第二只猫摆在主猫左边」的偏移（`if label != PANEL { ... }`）；
/// Pudding 只创建 `panel` 一个窗口，那段分支永远进不去，已删除。
fn default_origin(app: &AppHandle, size: LogicalSize<f64>) -> PhysicalPosition<i32> {
    let Some(monitor) = app.primary_monitor().ok().flatten() else {
        return PhysicalPosition::new(0, 0);
    };
    let factor = monitor.scale_factor();
    let area = monitor.work_area();
    PhysicalPosition::new(
        area.position.x + area.size.width as i32 - (size.width * factor).round() as i32 - (20.0 * factor).round() as i32,
        area.position.y + area.size.height as i32 - (size.height * factor).round() as i32,
    )
}

fn save_origin(app: &AppHandle, label: &str, origin: (i32, i32)) {
    let mut h = host(app);
    let p = prefix(label);
    h.store.set(&format!("{p}originX"), json!(origin.0));
    h.store.set(&format!("{p}originY"), json!(origin.1));
}

fn apply_scale(app: &AppHandle, value: f64, keep_origin: bool) {
    let scale = value.clamp(0.4, 2.0);
    host(app).store.set("catScale", json!(scale));
    let size = window_size(scale);
    for (label, window) in panels(app) {
        let origin = match keep_origin {
            true => window.outer_position().ok(),
            false => None,
        }
        .or_else(|| saved_origin(app, label))
        .unwrap_or_else(|| default_origin(app, size));
        let _ = window.set_size(size);
        let _ = window.set_position(origin);
    }
}

fn create_panel(app: &AppHandle, label: &'static str) -> tauri::Result<()> {
    let scale = host(app).settings().scale;
    let size = window_size(scale);
    host(app).cats.insert(label, Cat::new());
    let panel = WebviewWindowBuilder::new(app, label, WebviewUrl::App("index.html".into()))
        .title("Pudding")
        .inner_size(size.width, size.height)
        .visible(false)
        .decorations(false)
        .transparent(true)
        .shadow(false)
        .resizable(false)
        .maximizable(false)
        .minimizable(false)
        .skip_taskbar(true)
        .always_on_top(true)
        .focused(false)
        .focusable(false)
        .background_throttling(tauri::utils::config::BackgroundThrottlingPolicy::Disabled)
        .additional_browser_args(&browser_args())
        .initialization_script(bridge_script())
        .on_page_load(move |window, payload| {
            if payload.event() == PageLoadEvent::Finished {
                on_page_ready(window.app_handle(), label);
            }
        })
        .build()?;
    apply_low_memory(&panel);
    remember_browser_pid(&panel);
    let origin = saved_origin(app, label).unwrap_or_else(|| default_origin(app, size));
    panel.set_position(origin)?;
    panel.set_ignore_cursor_events(true)?;
    panel.show()?;
    // PUDDING-FORK[F044] 别的程序（任务管理器、误点的 Alt+F4、会发 WM_CLOSE 的脚本）给猫窗口
    // 发关闭请求时，Tauri 默认会真的销毁窗口；进程又靠托盘活着不退出，于是猫从桌面上彻底
    // 消失，只能重启程序。这里拦下关闭请求并留一条日志，窗口保持原样。
    // 上游 KeyCat 1.4.0（`src-tauri/src/main.rs:63-70`）同样是 `prevent_close`，但它随后
    // `hide()`；Pudding 的猫窗口就是整个界面，藏起来等于消失，所以这里不跟着隐藏。
    panel.on_window_event(|event| {
        if let tauri::WindowEvent::CloseRequested { api, .. } = event {
            api.prevent_close();
            log("panel got WM_CLOSE from another process; kept it open");
            logging::log_event(
                LogLevel::Warn,
                LogCategory::Window,
                "panel_close_blocked",
                json!({ "source": "external" }),
            );
        }
    });
    log(&format!("{label} created"));
    logging::log_event(
        LogLevel::Info,
        LogCategory::Window,
        "panel_created",
        json!({ "label": label, "width": size.width, "height": size.height, "scale": scale }),
    );
    watch_page(app, label);
    Ok(())
}

/// WebView2 can fail without an error reaching us: the window stays blank and the page never
/// loads or never runs. A page that has not sent a single message 30 s after its window was
/// made (it answers the frame count every 15 s, see start_status_reports) goes in the log, and
/// the menu says so until it answers.
fn watch_page(app: &AppHandle, label: &'static str) {
    let app = app.clone();
    thread::spawn(move || {
        thread::sleep(Duration::from_secs(30));
        let page_ready = {
            let mut h = host(&app);
            let Some(cat) = h.cats.get(label) else { return };
            if cat.answered {
                return;
            }
            let page_ready = cat.page_ready;
            h.page_failed = true;
            page_ready
        };
        log(&format!("{label} page has not answered 30 s after start (load finished: {page_ready})"));
        refresh_menu(&app);
    });
}

// MARK: Frame loop

fn tick(app: &AppHandle) {
    if !host(app).cats.get(PANEL).is_some_and(|cat| cat.page_ready) {
        return;
    }
    release_lost_keys(app);
    update_alt_bypass(app);
    let Ok(pointer) = app.cursor_position() else { return };
    let windows = panels(app);
    if let Some(drag) = host(app).drag.as_mut() {
        drag.last = (
            drag.origin.0 + (pointer.x - drag.cursor.0).round() as i32,
            drag.origin.1 + (pointer.y - drag.cursor.1).round() as i32,
        );
    }
    let dragged = host(app).drag.as_ref().map(|drag| (drag.label, drag.last));
    // Where each window is and its scale factor, for turning screen pixels into page pixels.
    let mut frames = Vec::new();
    for (label, window) in &windows {
        let origin = match dragged {
            Some((l, origin)) if l == *label => {
                let _ = window.set_position(PhysicalPosition::new(origin.0, origin.1));
                origin
            }
            _ => match window.outer_position() {
                Ok(pos) => (pos.x, pos.y),
                Err(_) => continue,
            },
        };
        let factor = window.scale_factor().unwrap_or(1.0);
        keep_size(app, window, factor);
        frames.push((*label, origin, factor));
    }
    keep_on_top(&windows);
    let delta = {
        let mut h = host(app);
        // The hook reports no pointer moves, so the movement is the pointer's change between
        // frames, in CSS pixels like the mac build's event deltas. It drives the mouse paw and
        // the pointer speed that makes the cat curious.
        let factor = frames.first().map(|f| f.2).unwrap_or(1.0);
        if let Some(last) = h.last_pointer.replace((pointer.x, pointer.y)) {
            h.pending_delta.0 += (pointer.x - last.0) / factor;
            h.pending_delta.1 += (pointer.y - last.1) / factor;
        }
        std::mem::replace(&mut h.pending_delta, (0.0, 0.0))
    };
    let mouse_cat = host(app).settings().mouse_cat;
    let to_page = |frame: &(&str, (i32, i32), f64), x: f64, y: f64| {
        (((x - f64::from(frame.1 .0)) / frame.2).round() as i32, ((y - f64::from(frame.1 .1)) / frame.2).round() as i32)
    };
    for frame in frames.iter() {
        let label = frame.0;
        let cursor = to_page(frame, pointer.x, pointer.y);
        let mut calls = Vec::new();
        {
            let mut h = host(app);
            let Some(cat) = h.cats.get_mut(label) else { continue };
            if cursor != cat.last_cursor {
                cat.last_cursor = cursor;
                calls.push(format!("cat.cursor({},{})", cursor.0, cursor.1));
            }
        }
        if mouse_cat && delta != (0.0, 0.0) {
            calls.push(format!("cat.mouseMove({:.1},{:.1})", delta.0, delta.1));
        }
        if !calls.is_empty() {
            let script = calls.join(";");
            js_to(app, label, &script);
        }
    }
}

/// Holds the panel to the size picked in the menu. Users have seen it creep larger while the
/// pointer moves over the cat or the cat is dragged, which makes the cat grow; log.txt notes
/// the first few corrections so the cause can be traced.
fn keep_size(app: &AppHandle, panel: &WebviewWindow, factor: f64) {
    let Ok(actual) = panel.inner_size() else { return };
    let want = window_size(host(app).scale());
    let off = |have: u32, logical: f64| (f64::from(have) - (logical * factor).round()).abs() > 1.0;
    if !off(actual.width, want.width) && !off(actual.height, want.height) {
        return;
    }
    let fixes = {
        let mut h = host(app);
        h.size_fixes += 1;
        h.size_fixes
    };
    if fixes <= 5 {
        log(&format!(
            "panel was {}x{}, restoring {}x{} (scale factor {factor})",
            actual.width,
            actual.height,
            (want.width * factor).round(),
            (want.height * factor).round()
        ));
    }
    let _ = panel.set_size(want);
}

/// Feeds hook input and a ~60 fps tick to the main thread, where all the state lives. A tick is
/// skipped while the previous one is still queued (a menu is open, say) rather than piling up.
fn start_pump(app: &AppHandle) {
    let (sink, inputs) = mpsc::channel::<Input>();
    match hook::start(sink.clone()) {
        Ok(()) => {
            host(app).hook_ready = true;
            log("global input hook started");
        }
        Err(error) => log(&format!("global input hook failed: {error}")),
    }
    let app = app.clone();
    let queued = Arc::new(AtomicBool::new(false));
    thread::Builder::new()
        .name("pump".into())
        .spawn(move || {
            // Holding a sender keeps the channel open even if the hook never started.
            let _sink = sink;
            let frame = Duration::from_millis(16);
            let mut next = Instant::now() + frame;
            loop {
                match inputs.recv_timeout(next.saturating_duration_since(Instant::now())) {
                    Ok(input) => {
                        let app2 = app.clone();
                        let _ = app.run_on_main_thread(move || on_input(&app2, input));
                    }
                    Err(RecvTimeoutError::Timeout) => {
                        next = Instant::now() + frame;
                        if !queued.swap(true, Ordering::AcqRel) {
                            let (app2, queued) = (app.clone(), queued.clone());
                            let _ = app.run_on_main_thread(move || {
                                queued.store(false, Ordering::Release);
                                tick(&app2);
                            });
                        }
                    }
                    Err(RecvTimeoutError::Disconnected) => return,
                }
            }
        })
        .expect("spawn pump thread");
}

// MARK: Input

/// The cat window under the pointer, if any, with the pointer in screen pixels.
fn panel_under_pointer(app: &AppHandle) -> Option<(&'static str, WebviewWindow, (f64, f64))> {
    let pointer = app.cursor_position().ok()?;
    panels(app).into_iter().find_map(|(label, window)| {
        let (pos, size) = (window.outer_position().ok()?, window.outer_size().ok()?);
        let inside = pointer.x >= f64::from(pos.x)
            && pointer.x < f64::from(pos.x) + f64::from(size.width)
            && pointer.y >= f64::from(pos.y)
            && pointer.y < f64::from(pos.y) + f64::from(size.height);
        let hit = host(app).cats.get(label).map(|cat| cat.hit != "none").unwrap_or(false);
        (inside && hit).then_some((label, window, (pointer.x, pointer.y)))
    })
}

fn is_alt(vk: u32) -> bool {
    matches!(vk, 0x12 | 0xA4 | 0xA5)
}

fn on_input(app: &AppHandle, input: Input) {
    match input {
        Input::Key { id, vk, code, down } => {
            let mut alt_released = false;
            {
                let mut h = host(app);
                // Autorepeat: one paw press per physical press.
                if down {
                    if h.held.contains_key(&id) {
                        return;
                    }
                    if is_alt(vk) {
                        if h.alt_since.is_none() {
                            h.alt_since = Some(Instant::now());
                            h.alt_combo = false;
                        }
                    } else if h.alt_since.is_some() {
                        // Alt+Tab, Alt+F4, AltGr and other chords must not turn into a takeover.
                        h.alt_combo = true;
                    }
                    h.held.insert(id, Held { vk, code, since: Instant::now() });
                } else {
                    if is_alt(vk) {
                        h.alt_since = None;
                        h.alt_combo = false;
                        if h.alt_taken_over {
                            h.alt_taken_over = false;
                            alt_released = true;
                        }
                    }
                    h.held.remove(&id);
                }
                h.key_events += 1;
            }
            if alt_released {
                update_click_targets(app);
                push_options(app);
            }
            if let Some(code) = code {
                js(app, &format!("cat.key('{code}',{down})"));
            }
        }
        Input::Button { button, down } => on_button(app, button, down),
        // Feed the wheel like a vertical mouse move and keep the wheel animation.
        Input::Wheel(notches) => {
            let mouse_cat = host(app).settings().mouse_cat;
            if mouse_cat {
                host(app).pending_delta.1 += -notches * 0.4;
                js(app, &format!("cat.mouseWheel({notches})"));
            }
        }
    }
}

/// Turns a long Alt hold into a temporary click-through pause, and drops it as soon as the
/// setting or the key goes away. The actual window state is applied in update_click_targets.
fn update_alt_bypass(app: &AppHandle) {
    let (enabled, click_through, hold_ms) = {
        let h = host(app);
        let s = h.settings();
        (s.alt_bypass, s.click_through, s.alt_hold_ms)
    };
    let mut changed = false;
    {
        let mut h = host(app);
        if !enabled || !click_through {
            h.alt_since = None;
            h.alt_combo = false;
            if h.alt_taken_over {
                h.alt_taken_over = false;
                changed = true;
            }
        } else if let Some(since) = h.alt_since {
            if !h.alt_combo && !h.alt_taken_over && since.elapsed() >= Duration::from_millis(hold_ms as u64) {
                h.alt_taken_over = true;
                changed = true;
            }
        }
    }
    if changed {
        update_click_targets(app);
        push_options(app);
    }
}

/// A key the hook saw go down and not yet up.
struct Held {
    vk: u32,
    code: Option<&'static str>,
    since: Instant,
}

/// The hook never sees some key-ups: Win+L takes the keyboard to the lock screen before L and
/// Win come up, and a key let go over an administrator window is hidden from it. The key would
/// then stay down on the page and its label hang over the keyboard until pressed again. So, as
/// the mac build does, a key held for a while is checked against the keyboard itself twice a
/// second, and let go if it is not actually down.
fn release_lost_keys(app: &AppHandle) {
    let mut alt_released = false;
    let lost: Vec<Option<&'static str>> = {
        let mut h = host(app);
        if h.last_held_check.elapsed() < Duration::from_millis(500) {
            return;
        }
        h.last_held_check = Instant::now();
        let ids: Vec<u32> = h
            .held
            .iter()
            .filter(|(_, key)| key.since.elapsed() > Duration::from_millis(400) && !hook::is_down(key.vk))
            .map(|(id, _)| *id)
            .collect();
        // Alt may be consumed by a system gesture (Alt+Tab) and never send its key-up.
        if !hook::is_down(0x12) && !hook::is_down(0xA4) && !hook::is_down(0xA5) {
            h.alt_since = None;
            h.alt_combo = false;
            if h.alt_taken_over {
                h.alt_taken_over = false;
                alt_released = true;
            }
        }
        ids.iter().filter_map(|id| h.held.remove(id)).map(|key| key.code).collect()
    };
    for code in lost.into_iter().flatten() {
        js(app, &format!("cat.key('{code}',false)"));
    }
    if alt_released {
        update_click_targets(app);
        push_options(app);
    }
}

fn on_button(app: &AppHandle, button: Button, down: bool) {
    if down {
        let click_through = {
            let h = host(app);
            h.settings().click_through && !h.alt_taken_over
        };
        if !click_through {
            if let Some((label, window, pointer)) = panel_under_pointer(app) {
                let hit = host(app).cats.get(label).map(|cat| cat.hit.clone()).unwrap_or_default();
                match button {
                    Button::Right => show_context_menu(app, &window),
                    Button::Left if hit == "pet" => start_pet(app, label, &window, pointer),
                    Button::Left => start_drag(app, label, &window, pointer),
                    Button::Other => {}
                }
            }
        }
    } else {
        stop_pet(app);
        stop_drag(app);
    }
    if host(app).settings().mouse_cat {
        let name = match button {
            Button::Left => "left",
            Button::Right => "right",
            Button::Other => "other",
        };
        js(app, &format!("cat.mouseButton({down},\"{name}\")"));
    }
}

fn start_pet(app: &AppHandle, label: &'static str, window: &WebviewWindow, pointer: (f64, f64)) {
    {
        let mut h = host(app);
        if h.petting.is_some() {
            return;
        }
        h.petting = Some(label);
    }
    let left = window.outer_position().map(|pos| f64::from(pos.x)).unwrap_or(0.0);
    let factor = window.scale_factor().unwrap_or(1.0);
    let script = format!("cat.pet(true, {})", ((pointer.0 - left) / factor).round());
    js_to(app, label, &script);
}

fn stop_pet(app: &AppHandle) {
    let Some(label) = host(app).petting.take() else { return };
    js_to(app, label, "cat.pet(false, 0)");
}

fn start_drag(app: &AppHandle, label: &'static str, window: &WebviewWindow, pointer: (f64, f64)) {
    let Ok(pos) = window.outer_position() else { return };
    {
        let mut h = host(app);
        if h.drag.is_some() {
            return;
        }
        h.drag = Some(Drag { label, cursor: pointer, origin: (pos.x, pos.y), last: (pos.x, pos.y) });
    }
    let _ = window.set_ignore_cursor_events(false);
}

fn stop_drag(app: &AppHandle) {
    let Some(drag) = host(app).drag.take() else { return };
    save_origin(app, drag.label, drag.last);
    update_click_targets(app);
}

/// Only the cat itself takes clicks, and in click-through mode not even that: everything goes
/// to the window underneath, and the menu is reached from the tray.
fn update_click_targets(app: &AppHandle) {
    for (label, window) in panels(app) {
        let ignore = {
            let h = host(app);
            if h.drag.as_ref().is_some_and(|drag| drag.label == label) {
                continue;
            }
            h.cats.get(label).map_or(true, |cat| cat.hit == "none")
                || (h.settings().click_through && !h.alt_taken_over)
        };
        let _ = window.set_ignore_cursor_events(ignore);
    }
}

// MARK: Bridge

#[tauri::command]
async fn host_message(app: AppHandle, webview: Webview, channel: String, message: Value) {
    match (webview.label(), channel.as_str()) {
        (label, "cat") => {
            if let Some(label) = cat_label(label) {
                on_cat_message(&app, label, &message);
            }
        }
        (SETTINGS, "settings") => on_settings_message(&app, &message),
        (STATS, "stats") => on_stats_message(&app, &message),
        (CUSTOM, "custom") => on_custom_message(&app, &message),
        _ => {}
    }
}

/// Messages from a cat's page: what is under the pointer, the memory to keep, a file to save,
/// a picture for the 今日小结 card, something to pass on to the other cat.
fn on_cat_message(app: &AppHandle, label: &'static str, message: &Value) {
    let recovered = {
        let mut h = host(app);
        if let Some(cat) = h.cats.get_mut(label) {
            cat.answered = true;
        }
        let recovered = h.page_failed && h.cats.values().all(|cat| cat.answered) && panel(app).is_some();
        if recovered {
            h.page_failed = false;
        }
        recovered
    };
    if recovered {
        log(&format!("{label} page answered"));
        refresh_menu(app);
    }
    if let Some(hit) = message.get("hit").and_then(Value::as_str) {
        if let Some(cat) = host(app).cats.get_mut(label) {
            cat.hit = hit.to_string();
        }
        update_click_targets(app);
    } else if let Some(ticks) = message.get("ticks").and_then(Value::as_f64) {
        write_status(app, ticks);
    } else if let Some(memory) = message.get("memory").filter(|m| m.is_object() && label == PANEL) {
        host(app).store.set("memory", memory.clone());
        stats_memory_changed(app);
    } else if let Some(file) = message.get("saveFile") {
        if let (Some(name), Some(data)) = (file.get("name").and_then(Value::as_str), file.get("base64").and_then(Value::as_str)) {
            save_picture(app, name, data);
        }
    } else if let Some(portrait) = message.get("portrait").and_then(Value::as_str) {
        if portrait.starts_with("data:image/png;base64,") {
            if let Some(window) = app.get_webview_window(STATS) {
                let _ = window.eval(format!("showPortrait({})", json!(portrait)));
            }
        }
    }
}

fn on_settings_message(app: &AppHandle, body: &Value) {
    // The settings page sends one change as { set: { key, value } }. Also accept a map of changes
    // ({ set: { coat: "black", sound: true } }) and { set: "coat", value: "black" } for older callers.
    let mut changes: Vec<(String, Value)> = Vec::new();
    if let Some(set) = body.get("set") {
        if let Some(object) = set.as_object() {
            if let (Some(key), Some(value)) = (object.get("key").and_then(Value::as_str), object.get("value")) {
                changes.push((key.to_string(), value.clone()));
            } else {
                for (key, value) in object {
                    changes.push((key.clone(), value.clone()));
                }
            }
        } else if let (Some(key), Some(value)) = (set.as_str(), body.get("value")) {
            changes.push((key.to_string(), value.clone()));
        }
    }
    if !changes.is_empty() {
        {
            let mut h = host(app);
            for (key, value) in &changes {
                h.store.set(key, value.clone());
            }
            // Clean up the two stray keys written by builds that treated { key, value } as a map.
            if h.store.get("key").is_some() {
                h.store.remove("key");
            }
            if h.store.get("value").is_some() {
                h.store.remove("value");
            }
        }
        if changes.iter().any(|(key, _)| key == "privacy" || key == "clickThrough") {
            update_click_targets(app);
        }
        // PUDDING-FORK[F046] 快捷键开关或组合键改了，就重新登记一次，把失败原因带回设置页。
        if changes.iter().any(|(key, _)| key == "hotkey" || key == "hotkeyCombo") {
            let (enabled, combo) = {
                let h = host(app);
                let s = h.settings();
                (s.hotkey, s.hotkey_combo)
            };
            let failed = hotkey::apply(app, enabled, &combo).err();
            if let Some(error) = &failed {
                log(&format!("hotkey failed: {error}"));
                logging::log_event(LogLevel::Warn, LogCategory::App, "hotkey_failed", json!({ "error": error }));
            }
            host(app).hotkey_failed = failed;
        }
        push_options(app);
        refresh_menu(app);
        refresh_settings_window(app);
    }
    if let Some(scale) = body.get("scale").and_then(Value::as_f64).filter(|v| v.is_finite()) {
        apply_scale(app, scale, true);
        push_options(app);
        refresh_settings_window(app);
    }
    if let Some(action) = body.get("run").and_then(Value::as_str) {
        run_settings_action(app, action);
    }
    if let Some(tune) = body.get("tune").and_then(Value::as_object) {
        {
            let mut h = host(app);
            let mut merged = h.settings().tune;
            if let Some(saved) = merged.as_object_mut() {
                saved.extend(tune.clone());
            }
            h.store.set("tune", merged);
        }
        push_options(app);
    } else if let Some(preset) = body.get("preset").filter(|p| p.is_object()) {
        // A personality replaces every saved value at once.
        host(app).store.set("tune", preset.clone());
        push_options(app);
    } else if body.get("reset").and_then(Value::as_bool) == Some(true) {
        host(app).store.set("tune", json!({}));
        push_options(app);
    } else if let Some(test) = body.get("test").and_then(Value::as_str).filter(|t| t.bytes().all(|b| b.is_ascii_alphabetic())) {
        let script = format!("cat.test('{test}')");
        js_to(app, PANEL, &script);
    }
}

fn run_settings_action(app: &AppHandle, action: &str) {
    match action {
        "custom" => open_custom(app, None),
        "customBoard" => open_custom(app, Some("board")),
        "record" => js_to(app, PANEL, "cat.record(3)"),
        "home" => {
            {
                let mut h = host(app);
                for key in ["originX", "originY"] {
                    h.store.remove(key);
                }
            }
            let scale = host(app).settings().scale;
            apply_scale(app, scale, false);
        }
        "autostart" => {
            let on = host(app).autostart == Mode::Off;
            set_autostart(app, if on { autostart_mode(app) } else { Mode::Off });
        }
        "admin" => toggle_admin(app),
        "privacyAccess" => {}
        "relaunch" => app.restart(),
        "update" | "update:check" => request_update_check(app),
        "install" | "update:install" => install_update(app),
        "releases" => open_releases(),
        // PUDDING-FORK[F040] 日志模式随版本自动决定（测试版=诊断，正式版=关闭），
        // 设置页只显示当前模式，不再接受手动切换。
        "openLogs" => {
            logging::open_logs();
        }
        "exportLogs" => {
            let result = logging::export_logs();
            log(&format!("export logs: {result}"));
            refresh_settings_window(app);
        }
        _ => log(&format!("unknown settings action: {action}")),
    }
}

/// PUDDING-FORK[F012] Beta / Pre-release 版本不使用稳定版 updater；`releases/latest` 指向稳定
/// 通道，检查 beta 会漏掉测试版，或用稳定版覆盖测试版。测试版只提示手动到 Releases 下载。
pub(crate) fn is_prerelease(version: &str) -> bool {
    version.split_once('-').is_some()
}

fn request_update_check(app: &AppHandle) {
    if is_prerelease(&app.package_info().version.to_string()) {
        open_releases();
    } else {
        tauri::async_runtime::spawn(check_for_updates(app.clone(), true));
    }
}

fn open_releases() {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let _ = std::process::Command::new("cmd")
            .args(["/C", "start", "", RELEASES_URL])
            .creation_flags(0x0800_0000) // CREATE_NO_WINDOW
            .spawn();
    }
    #[cfg(not(windows))]
    {
        let _ = std::process::Command::new("open").arg(RELEASES_URL).spawn();
    }
}

fn on_stats_message(app: &AppHandle, body: &Value) {
    if let Some(save) = body.get("save") {
        if let (Some(name), Some(data)) = (save.get("name").and_then(Value::as_str), save.get("base64").and_then(Value::as_str)) {
            save_picture(app, name, data);
        }
    } else if body.get("refresh").is_some() {
        refresh_stats(app);
    }
}

fn list_of(app: &AppHandle, key: &str) -> Vec<Value> {
    host(app).store.get(key).and_then(Value::as_array).cloned().unwrap_or_default()
}

fn upsert_custom(app: &AppHandle, key: &str, item: &Value) {
    let Some(id) = item.get("id").and_then(Value::as_str) else { return };
    let mut list = list_of(app, key);
    if let Some(slot) = list.iter_mut().find(|v| v.get("id").and_then(Value::as_str) == Some(id)) {
        *slot = item.clone();
    } else {
        list.push(item.clone());
    }
    host(app).store.set(key, Value::Array(list));
}

fn on_custom_message(app: &AppHandle, body: &Value) {
    if let Some(cat) = body.get("save").filter(|v| v.is_object()) {
        upsert_custom(app, "customCats", cat);
        // Keep the desktop cat live while the editor is open. Calling push_custom_state here
        // would re-seed the editor and could jump back to the first saved cat.
        push_options(app);
        refresh_settings_window(app);
    }
    if let Some(board) = body.get("saveBoard").filter(|v| v.is_object()) {
        upsert_custom(app, "customBoards", board);
        push_options(app);
        refresh_settings_window(app);
    }
    if let Some(id) = body.get("remove").and_then(Value::as_str) {
        let mut list = list_of(app, "customCats");
        list.retain(|v| v.get("id").and_then(Value::as_str) != Some(id));
        host(app).store.set("customCats", Value::Array(list));
        let in_use = { host(app).settings().coat == format!("custom:{id}") };
        if in_use {
            host(app).store.set("coat", json!("black"));
        }
        push_custom_state(app, None);
        push_options(app);
        refresh_settings_window(app);
    }
    if let Some(id) = body.get("removeBoard").and_then(Value::as_str) {
        let mut list = list_of(app, "customBoards");
        list.retain(|v| v.get("id").and_then(Value::as_str) != Some(id));
        host(app).store.set("customBoards", Value::Array(list));
        let in_use = { host(app).settings().keyboard_color == format!("custom:{id}") };
        if in_use {
            host(app).store.set("keyboardColor", json!("cream"));
        }
        push_custom_state(app, None);
        push_options(app);
        refresh_settings_window(app);
    }
    if let Some(id) = body.get("use").and_then(Value::as_str) {
        host(app).store.set("coat", json!(format!("custom:{id}")));
        push_options(app);
        push_custom_state(app, None);
        refresh_settings_window(app);
    }
    if let Some(id) = body.get("useBoard").and_then(Value::as_str) {
        host(app).store.set("keyboardColor", json!(format!("custom:{id}")));
        push_options(app);
        push_custom_state(app, None);
        refresh_settings_window(app);
    }
    if let Some(scale) = body.get("scale").and_then(Value::as_f64).filter(|v| v.is_finite()) {
        apply_scale(app, scale, true);
        push_options(app);
        refresh_settings_window(app);
    }
}

// MARK: Menu

type Item = Box<dyn IsMenuItem<Wry>>;

fn check(app: &AppHandle, id: String, text: &str, checked: bool) -> tauri::Result<Item> {
    Ok(Box::new(CheckMenuItem::with_id(app, id, text, true, checked, None::<&str>)?))
}

fn action(app: &AppHandle, id: &str, text: &str) -> tauri::Result<Item> {
    Ok(Box::new(MenuItem::with_id(app, id, text, true, None::<&str>)?))
}

fn note(app: &AppHandle, text: &str) -> tauri::Result<Item> {
    Ok(Box::new(MenuItem::new(app, text, false, None::<&str>)?))
}

fn separator(app: &AppHandle) -> tauri::Result<Item> {
    Ok(Box::new(PredefinedMenuItem::separator(app)?))
}

fn toggle(app: &AppHandle, text: &str, key: &str, on: bool) -> tauri::Result<Item> {
    check(app, format!("set:{key}={}", !on), text, on)
}

fn build_menu(app: &AppHandle) -> tauri::Result<Menu<Wry>> {
    let (s, hook_ready, page_failed, update) = {
        let h = host(app);
        (h.settings(), h.hook_ready, h.page_failed, h.update.clone())
    };
    // Same structure and wording as the current KeyCat tray: a short right-click menu,
    // while appearance, habits and system switches live in the settings window.
    let visible = panel(app).and_then(|panel| panel.is_visible().ok()).unwrap_or(false);
    let mut items = vec![
        action(app, "stats", "今日小结…")?,
        separator(app)?,
        action(app, "settings", "养猫设置…")?,
        separator(app)?,
        toggle(app, "隐私模式", "privacy", s.privacy)?,
        toggle(app, "猫抓鼠标", "mouseCat", s.mouse_cat)?,
        toggle(app, "鼠标穿透", "clickThrough", s.click_through)?,
    ];
    if s.click_through {
        items.push(toggle(app, "Alt 临时接管", "altBypass", s.alt_bypass)?);
    }
    items.push(action(app, "visibility", if visible { "隐藏" } else { "显示" })?);
    items.push(action(app, "home", "回到右下角")?);
    items.push(separator(app)?);
    match update {
        UpdateState::Ready(version) => items.push(action(app, "update:install", &format!("重启并更新到 v{version}"))?),
        UpdateState::Downloading(version, percent) => items.push(note(app, &format!("正在下载 v{version}… {percent}%"))?),
        UpdateState::Checking => items.push(note(app, "正在检查更新…")?),
        UpdateState::Failed => items.push(action(app, "update:check", "检查更新失败，点击重试")?),
        UpdateState::Manual => items.push(action(app, "releases", "手动下载测试版…")?),
        UpdateState::Current => items.push(note(app, "已是最新版本")?),
        UpdateState::Idle => {}
    }
    items.push(note(app, &format!("Pudding v{}", app.package_info().version.to_string()))?);
    if !DEV && !hook_ready {
        items.push(note(app, "键盘监听未启动（详见 log.txt）")?);
    }
    if page_failed {
        items.push(note(app, "猫的页面未加载（详见 log.txt）")?);
    }
    items.push(separator(app)?);
    items.push(action(app, "quit", "退出 Pudding")?);
    let refs: Vec<&dyn IsMenuItem<Wry>> = items.iter().map(|item| item.as_ref()).collect();
    Menu::with_items(app, &refs)
}

fn rebuild_menu(app: &AppHandle) {
    let Some(tray) = app.tray_by_id(TRAY) else { return };
    match build_menu(app) {
        Ok(menu) => {
            let _ = tray.set_menu(Some(menu));
        }
        Err(error) => log(&format!("menu build failed: {error}")),
    }
}

/// Rebuilds the tray menu from any thread.
fn refresh_menu(app: &AppHandle) {
    let app2 = app.clone();
    let _ = app.run_on_main_thread(move || rebuild_menu(&app2));
}

fn show_context_menu(app: &AppHandle, panel: &WebviewWindow) {
    match build_menu(app) {
        Ok(menu) => {
            let _ = panel.popup_menu(&menu);
        }
        Err(error) => log(&format!("menu build failed: {error}")),
    }
}

/// Saves a look setting, sends it to the cat and redraws the menu so the checkmarks follow.
fn on_menu(app: &AppHandle, id: &str) {
    if let Some((key, raw)) = id.strip_prefix("set:").and_then(|rest| rest.split_once('=')) {
        if let Ok(value) = serde_json::from_str::<Value>(raw) {
            host(app).store.set(key, value);
            push_options(app);
            update_click_targets(app);
            refresh_settings_window(app);
        }
    } else if let Some(value) = id.strip_prefix("scale:").and_then(|raw| raw.parse::<f64>().ok()) {
        apply_scale(app, value, true);
        refresh_settings_window(app);
    } else {
        match id {
            "settings" => open_settings(app),
            "stats" => open_stats(app),
            "custom" => open_custom(app, None),
            "customBoard" => open_custom(app, Some("board")),
            "record" => js_to(app, PANEL, "cat.record(3)"),
            "autostart" => {
                let on = host(app).autostart == Mode::Off;
                set_autostart(app, if on { autostart_mode(app) } else { Mode::Off });
            }
            "admin" => toggle_admin(app),
            "home" => {
                {
                    let mut h = host(app);
                    for key in ["originX", "originY"] {
                        h.store.remove(key);
                    }
                }
                let scale = host(app).settings().scale;
                apply_scale(app, scale, false);
            }
            "visibility" => toggle_visible(app),
            "update:check" => request_update_check(app),
            "update:install" => install_update(app),
            "quit" => app.exit(0),
            _ => {}
        }
    }
    rebuild_menu(app);
}

// MARK: Administrator mode

/// How start at login has to work for the way Pudding runs now. A copy outside Program Files
/// keeps the Run key even as administrator; it then asks at login through the UAC prompt.
fn autostart_mode(app: &AppHandle) -> Mode {
    if host(app).settings().run_as_admin && elevate::is_elevated() && autostart::task_allowed() {
        Mode::Task
    } else {
        Mode::RunKey
    }
}

fn set_autostart(app: &AppHandle, mode: Mode) {
    match autostart::set(mode) {
        Ok(()) => host(app).autostart = mode,
        Err(error) => log(&format!("autostart change to {mode:?} failed: {error}")),
    }
}

/// Moves an enabled start at login over to the kind that matches the administrator setting.
/// Without elevation the task can be neither made nor removed, so that waits for an elevated run.
fn sync_autostart(app: &AppHandle) {
    let current = host(app).autostart;
    let want = autostart_mode(app);
    if DEV || current == Mode::Off {
        return;
    }
    // Moved or reinstalled elsewhere: point the task at this copy, which a normal start then
    // hands over to without a UAC prompt (see prepare_launch).
    if current == Mode::Task && want == Mode::Task && !autostart::task_runs_this() {
        return set_autostart(app, Mode::Task);
    }
    if current == want {
        return;
    }
    if want == Mode::Task || elevate::is_elevated() {
        set_autostart(app, want);
    }
}

/// Turning it on restarts Pudding elevated behind the UAC prompt; turning it off takes effect the
/// next time Pudding starts, since an elevated program cannot drop its rights.
fn toggle_admin(app: &AppHandle) {
    let on = !host(app).settings().run_as_admin;
    host(app).store.set("runAsAdmin", json!(on));
    if on && !elevate::is_elevated() {
        match elevate::relaunch(&format!("--after {}", std::process::id())) {
            Ok(()) => {
                log("restarting as administrator");
                return app.exit(0);
            }
            Err(error) => {
                log(&format!("administrator restart declined: {error}"));
                host(app).store.set("runAsAdmin", json!(false));
            }
        }
    }
    sync_autostart(app);
}

/// Before anything else starts: a restart waits for the copy that launched it to quit (or
/// single-instance would close it), and with the administrator setting on, a normal start hands
/// over to an elevated one: through the login task when there is one, which asks nothing,
/// otherwise behind the UAC prompt. Returns false when this process should quit at once.
fn prepare_launch() -> bool {
    let args: Vec<String> = std::env::args().collect();
    if let Some(pid) = args.iter().position(|arg| arg == "--after").and_then(|i| args.get(i + 1)?.parse().ok()) {
        elevate::wait_for_exit(pid);
        return true;
    }
    if DEV || elevate::is_elevated() {
        return true;
    }
    let Some(dir) = std::env::var_os("APPDATA") else { return true };
    let store = Store::open(PathBuf::from(dir).join(IDENTIFIER).join("settings.json"));
    // Declined, Pudding still runs, just without key presses from elevated windows.
    store.get("runAsAdmin") != Some(&Value::Bool(true)) || (!autostart::run_task() && elevate::relaunch("").is_err())
}

// MARK: Settings window

fn settings_values(app: &AppHandle) -> Value {
    let h = host(app);
    let s = h.settings();
    json!({
        "style": s.style,
        "coat": s.coat,
        "pattern": s.pattern,
        "eyeColor": s.eye,
        "eyeShine": s.shine,
        "collar": s.collar,
        "gloves": s.gloves,
        "blush": s.blush,
        "whiskers": s.whiskers,
        "softPoints": s.soft_points,
        "mouseCable": s.mouse_cable,
        "keyboardColor": s.keyboard_color,
        "keyboardLayout": s.keyboard_layout,
        "mouseCat": s.mouse_cat,
        "boardShift": s.board_shift,
        // PUDDING-FORK[F020] 猫与键盘的白边宽度，0 为完全关闭。
        "outline": s.outline,
        "armOutline": s.arm_outline,
        "boardOutline": s.board_outline,
        "opacity": s.opacity,
        "hoverFade": s.hover_fade,
        "hoverOpacity": s.hover_opacity,
        "fadeMs": s.fade_ms,
        "privacy": s.privacy,
        "clickThrough": s.click_through,
        "altBypass": s.alt_bypass,
        "altHoldMs": s.alt_hold_ms,
        "runAsAdmin": s.run_as_admin,
        "sleepAfter": s.sleep_after,
        "tune": s.tune,
        "scale": s.scale,
        "sound": s.sound,
        "keySound": s.key_sound,
        "volume": s.volume,
        "mouseMirror": s.mouse_mirror,
        "festival": s.festival,
        // PUDDING-FORK[F046] 全局显示/隐藏快捷键。
        "hotkey": s.hotkey,
        "hotkeyCombo": s.hotkey_combo,
    })
}

fn host_state(app: &AppHandle) -> Value {
    let h = host(app);
    let update = match h.update.clone() {
        UpdateState::Ready(version) => json!({ "state": "ready", "version": version }),
        UpdateState::Downloading(_, percent) => json!({ "state": "downloading", "percent": percent }),
        UpdateState::Checking => json!({ "state": "checking" }),
        UpdateState::Current => json!({ "state": "current" }),
        UpdateState::Failed => json!({ "state": "failed" }),
        UpdateState::Manual => json!({ "state": "manual", "url": RELEASES_URL }),
        UpdateState::Idle => json!({ "state": "idle" }),
    };
    json!({
        "autostart": h.autostart != Mode::Off,
        "admin": h.settings().run_as_admin,
        "platform": "windows",
        "version": app.package_info().version.to_string(),
        "update": update,
        "logging": logging::status(),
        // PUDDING-FORK[F046] 注册失败时把原因带回设置页，而不是只写进 log.txt。
        "hotkeyFailed": h.hotkey_failed.clone(),
        "notes": if h.page_failed { vec!["猫的页面未加载，详见 log.txt".to_string()] } else { Vec::<String>::new() },
    })
}

fn push_settings_state(app: &AppHandle) {
    let Some(window) = app.get_webview_window(SETTINGS) else { return };
    let values = settings_values(app);
    let (tune, cats, boards) = {
        let h = host(app);
        (
            h.settings().tune,
            h.store.get("customCats").cloned().unwrap_or_else(|| json!([])),
            h.store.get("customBoards").cloned().unwrap_or_else(|| json!([])),
        )
    };
    let host = host_state(app);
    let state = json!({
        "values": values,
        "tune": tune,
        "cats": cats,
        "boards": boards,
        "host": host,
    });
    let _ = window.eval(format!("window.showSettings && showSettings({state})"));
}

fn refresh_settings_window(app: &AppHandle) {
    push_settings_state(app);
}

// PUDDING-FORK[F005] 设置窗口固定 555px 宽、仅高度可调；关闭只隐藏，避免重开时重复创建
// WebView2 导致猫咪和输入监控卡死。
fn open_settings(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(SETTINGS) {
        let _ = window.show();
        let _ = window.set_focus();
        push_settings_state(app);
        return;
    }
    let built = WebviewWindowBuilder::new(app, SETTINGS, WebviewUrl::App("settings.html".into()))
        .title("Pudding 设置")
        .inner_size(555.0, 1111.0)
        .resizable(true)
        .maximizable(false)
        .visible(false)
        .center()
        .additional_browser_args(&browser_args())
        .initialization_script(bridge_script())
        .on_page_load(|window, payload| {
            if payload.event() == PageLoadEvent::Finished {
                push_settings_state(window.app_handle());
            }
        })
        .build();
    match built {
        Ok(window) => {
            apply_low_memory(&window);
            // The settings page is a fixed-width, vertically resizable panel. Tauri's
            // `inner_size` above is in logical pixels, which becomes 694 px wide at 125%
            // scaling; use physical pixels here so the client area is 555 px on every DPI.
            let _ = window.set_min_size(Some(tauri::PhysicalSize::new(555, 480)));
            let _ = window.set_max_size(Some(tauri::PhysicalSize::new(555, 10000)));
            let _ = window.set_resizable(true);
            let _ = window.show();
            // Apply the physical size after showing: the builder's logical `inner_size`
            // is otherwise re-applied by the window manager when the hidden window is shown.
            let _ = window.set_size(tauri::PhysicalSize::new(555, 1111));
            let _ = window.center();
            let _ = window.set_focus();
            hide_on_close(window);
        }
        Err(error) => log(&format!("settings window failed: {error}")),
    }
}

/// Closing an auxiliary window only hides it, so reopening it never creates a second WebView2
/// against the same data folder. Re-creating that webview was what froze the cat after the
/// settings window had been closed and opened again.
fn hide_on_close(window: WebviewWindow) {
    let closing = window.clone();
    window.on_window_event(move |event| {
        if let tauri::WindowEvent::CloseRequested { api, .. } = event {
            api.prevent_close();
            let _ = closing.hide();
        }
    });
}

fn push_custom_state(app: &AppHandle, tab: Option<&str>) {
    let Some(window) = app.get_webview_window(CUSTOM) else { return };
    let state = {
        let h = host(app);
        let s = h.settings();
        let selected = s.coat.strip_prefix("custom:").map(|id| json!(id));
        let board = s.keyboard_color.strip_prefix("custom:").map(|id| json!(id));
        json!({
            "cats": h.store.get("customCats").cloned().unwrap_or_else(|| json!([])),
            "selected": selected,
            "scale": s.scale,
            "boards": h.store.get("customBoards").cloned().unwrap_or_else(|| json!([])),
            "board": board,
            "tab": tab,
        })
    };
    let _ = window.eval(format!("window.initCustom && initCustom({state})"));
}

// PUDDING-FORK[F011] 自定义窗口与设置窗口一致：固定 555px 宽，只允许调整高度。
fn open_custom(app: &AppHandle, tab: Option<&'static str>) {
    if let Some(window) = app.get_webview_window(CUSTOM) {
        let _ = window.set_min_size(Some(tauri::PhysicalSize::new(555, 480)));
        let _ = window.set_max_size(Some(tauri::PhysicalSize::new(555, 10000)));
        let _ = window.set_resizable(true);
        let _ = window.show();
        let _ = window.set_focus();
        if let Some(tab) = tab {
            let _ = window.eval(format!("window.showTab && showTab('{tab}')"));
        }
        push_custom_state(app, tab);
        return;
    }
    let built = WebviewWindowBuilder::new(app, CUSTOM, WebviewUrl::App("custom.html".into()))
        .title("Pudding 自定义")
        .inner_size(555.0, 1111.0)
        .resizable(true)
        .maximizable(false)
        .visible(false)
        .center()
        .additional_browser_args(&browser_args())
        .initialization_script(bridge_script())
        .on_page_load(move |window, payload| {
            match payload.event() {
                PageLoadEvent::Started => log("custom page started"),
                PageLoadEvent::Finished => {
                    log("custom page loaded");
                    push_custom_state(window.app_handle(), tab);
                    let _ = window.set_min_size(Some(tauri::PhysicalSize::new(555, 480)));
                    let _ = window.set_max_size(Some(tauri::PhysicalSize::new(555, 10000)));
                    let _ = window.set_resizable(true);
                    // Show only after the page has painted its first frame. Showing the hidden
                    // WebView2 as soon as build() returns can leave it white until a resize.
                    let _ = window.show();
                    let _ = window.set_size(tauri::PhysicalSize::new(555, 1111));
                    let _ = window.center();
                    let _ = window.set_focus();
                }
            }
        })
        .build();
    match built {
        Ok(window) => {
            apply_low_memory(&window);
            hide_on_close(window);
        }
        Err(error) => log(&format!("custom window failed: {error}")),
    }
}

// MARK: Stats window

/// The 今日小结 window: web/stats.html shows today's counts from the cat's memory and a picture of
/// the cat. Opening or refreshing it asks the cat to save its memory first, so the numbers are current.
fn open_stats(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(STATS) {
        let _ = window.show();
        let _ = window.set_focus();
        refresh_stats(app);
        return;
    }
    let built = WebviewWindowBuilder::new(app, STATS, WebviewUrl::App("stats.html".into()))
        .title("Pudding 今日小结")
        .inner_size(380.0, 720.0)
        .resizable(false)
        .maximizable(false)
        .visible(false)
        .center()
        .additional_browser_args(&browser_args())
        .initialization_script(bridge_script())
        .on_page_load(|window, payload| {
            if payload.event() == PageLoadEvent::Finished {
                refresh_stats(window.app_handle());
            }
        })
        .build();
    match built {
        Ok(window) => {
            apply_low_memory(&window);
            let _ = window.show();
            let _ = window.set_focus();
            hide_on_close(window);
        }
        Err(error) => log(&format!("stats window failed: {error}")),
    }
}

/// The cat posts its memory and a portrait; both come back through `on_cat_message`.
fn refresh_stats(app: &AppHandle) {
    js_to(app, PANEL, "cat.saveMemory(); cat.portrait()");
    stats_memory_changed(app);
}

fn stats_memory_changed(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(STATS) {
        let _ = window.eval(format!("initStats({})", memory(app)));
    }
}

/// Saves a picture the page made (拍一张, the 今日小结 card) into Pictures\Pudding and shows it in
/// Explorer.
fn save_picture(app: &AppHandle, name: &str, base64: &str) {
    let safe = name.replace(['/', '\\', ':', '*', '?', '"', '<', '>', '|'], "-");
    let ext = safe.rsplit('.').next().unwrap_or("").to_ascii_lowercase();
    if safe.starts_with('.') || !["gif", "png"].contains(&ext.as_str()) {
        return;
    }
    let Some(bytes) = decode_base64(base64) else { return };
    let Ok(dir) = app.path().picture_dir().map(|dir| dir.join("Pudding")) else { return };
    let path = dir.join(&safe);
    match fs::create_dir_all(&dir).and_then(|_| fs::write(&path, bytes)) {
        Ok(()) => {
            log(&format!("saved {safe}"));
            reveal(&path);
        }
        Err(error) => log(&format!("saving {safe} failed: {error}")),
    }
}

fn decode_base64(text: &str) -> Option<Vec<u8>> {
    let value = |c: u8| match c {
        b'A'..=b'Z' => Some(c - b'A'),
        b'a'..=b'z' => Some(c - b'a' + 26),
        b'0'..=b'9' => Some(c - b'0' + 52),
        b'+' => Some(62),
        b'/' => Some(63),
        _ => None,
    };
    let clean: Vec<u8> = text.bytes().filter(|c| !c.is_ascii_whitespace() && *c != b'=').collect();
    let mut out = Vec::with_capacity(clean.len() * 3 / 4);
    for chunk in clean.chunks(4) {
        let v: Vec<u8> = chunk.iter().map(|&c| value(c)).collect::<Option<_>>()?;
        let n = v.iter().enumerate().fold(0u32, |acc, (i, &d)| acc | u32::from(d) << (18 - 6 * i));
        out.extend_from_slice(&n.to_be_bytes()[1..v.len()]);
    }
    Some(out)
}

/// The cat sometimes ended up behind ordinary windows (VS Code, say) although it is always on
/// top, until a setting change put it back (#22): Windows can drop a window out of the topmost
/// band without telling it. So whenever another window comes to the front, and whenever a cat
/// window has lost its topmost style, it goes back on top, without taking the focus.
#[cfg(windows)]
fn keep_on_top(windows: &[(&'static str, WebviewWindow)]) {
    use std::sync::atomic::AtomicIsize;
    use windows::Win32::UI::WindowsAndMessaging::{
        GetForegroundWindow, GetWindowLongW, SetWindowPos, GWL_EXSTYLE, HWND_TOPMOST, SWP_NOACTIVATE, SWP_NOMOVE,
        SWP_NOOWNERZORDER, SWP_NOSIZE, WS_EX_TOPMOST,
    };
    static FRONT: AtomicIsize = AtomicIsize::new(0);
    let front = unsafe { GetForegroundWindow() }.0 as isize;
    let switched = FRONT.swap(front, Ordering::Relaxed) != front;
    for (_, window) in windows {
        let Ok(hwnd) = window.hwnd() else { continue };
        let topmost = (unsafe { GetWindowLongW(hwnd, GWL_EXSTYLE) } as u32) & WS_EX_TOPMOST.0 != 0;
        if switched || !topmost {
            unsafe {
                let _ = SetWindowPos(hwnd, Some(HWND_TOPMOST), 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | SWP_NOOWNERZORDER);
            }
        }
    }
}

#[cfg(not(windows))]
fn keep_on_top(_windows: &[(&'static str, WebviewWindow)]) {}

#[cfg(windows)]
fn reveal(path: &std::path::Path) {
    let _ = std::process::Command::new("explorer").arg(format!("/select,{}", path.display())).spawn();
}

#[cfg(not(windows))]
fn reveal(_path: &std::path::Path) {}

// MARK: Status & updates

fn start_status_reports(app: &AppHandle) {
    let app = app.clone();
    thread::spawn(move || {
        thread::sleep(Duration::from_secs(2));
        loop {
            // The page counts frames into cat.state.ticks; reset it, then read it a second later.
            let app2 = app.clone();
            let _ = app.run_on_main_thread(move || js(&app2, "cat.state.ticks = 0"));
            thread::sleep(Duration::from_secs(1));
            let app2 = app.clone();
            let _ = app.run_on_main_thread(move || {
                js(&app2, "window.webkit.messageHandlers.cat.postMessage({ ticks: cat.state.ticks })")
            });
            thread::sleep(Duration::from_secs(14));
        }
    });
}

fn write_status(app: &AppHandle, ticks: f64) {
    let (hook_ready, key_events) = {
        let h = host(app);
        (h.hook_ready, h.key_events)
    };
    let line = format!(
        "{} keyboard={} keyEvents={key_events} fps={}\n",
        timestamp(),
        if hook_ready { "active" } else { "missing" },
        ticks.round()
    );
    let _ = fs::write(data_dir().join("status.txt"), line);
}

fn set_update(app: &AppHandle, state: UpdateState) {
    let changed = {
        let mut h = host(app);
        let changed = h.update != state;
        h.update = state;
        changed
    };
    if changed {
        refresh_menu(app);
        refresh_settings_window(app);
    }
}

/// The check gives up after 10 s, so a network that cannot reach GitHub (common in mainland
/// China) fails fast instead of hanging in 正在检查更新…. The download gets longer, a few MB on
/// a slow line.
const UPDATE_CHECK_TIMEOUT: Duration = Duration::from_secs(10);
const UPDATE_DOWNLOAD_TIMEOUT: Duration = Duration::from_secs(10 * 60);

/// Checks for a new version and downloads it. `manual` is a click on 检查更新…: only then does a
/// failure show in the menu. The timed checks fail quietly and are retried sooner (see
/// start_update_checks). Returns false if the check or the download failed.
async fn check_for_updates(app: AppHandle, manual: bool) -> bool {
    if DEV {
        return true;
    }
    if is_prerelease(&app.package_info().version.to_string()) {
        set_update(&app, UpdateState::Manual);
        return false;
    }
    {
        let h = host(&app);
        if matches!(h.update, UpdateState::Checking | UpdateState::Downloading(..) | UpdateState::Ready(_)) {
            return true;
        }
    }
    set_update(&app, UpdateState::Checking);
    let failed = if manual { UpdateState::Failed } else { UpdateState::Idle };
    let found = match app.updater_builder().timeout(UPDATE_CHECK_TIMEOUT).build() {
        Ok(updater) => updater.check().await,
        Err(error) => Err(error),
    };
    let mut update = match found {
        Ok(Some(update)) => update,
        Ok(None) => {
            set_update(&app, UpdateState::Current);
            return true;
        }
        Err(error) => {
            log(&format!("update check failed: {error}"));
            set_update(&app, failed);
            return false;
        }
    };
    update.timeout = Some(UPDATE_DOWNLOAD_TIMEOUT);
    let version = update.version.clone();
    log(&format!("update {version} available"));
    set_update(&app, UpdateState::Downloading(version.clone(), 0));
    let (progress_app, progress_version) = (app.clone(), version.clone());
    let mut received = 0u64;
    let downloaded = update
        .download(
            move |chunk, total| {
                received += chunk as u64;
                if let Some(total) = total.filter(|total| *total > 0) {
                    let percent = (received * 100 / total).min(100) as u32;
                    set_update(&progress_app, UpdateState::Downloading(progress_version.clone(), percent));
                }
            },
            || {},
        )
        .await;
    match downloaded {
        Ok(bytes) => {
            log(&format!("update {version} downloaded"));
            host(&app).downloaded = Some((update, bytes));
            set_update(&app, UpdateState::Ready(version.clone()));
            if let Some(tray) = app.tray_by_id(TRAY) {
                let _ = tray.set_tooltip(Some(format!("Pudding：v{version} 已下载，可从菜单重启更新")));
            }
            true
        }
        Err(error) => {
            log(&format!("update download failed: {error}"));
            set_update(&app, failed);
            false
        }
    }
}

// PUDDING-FORK[F002] KeyCat 使用 NSIS 安装包和安装式更新；Pudding 是 Windows 单文件绿色版，
// 这里改为下载新 exe、退出后由批处理脚本替换自身并重启。
/// Replaces this exe with the downloaded one. Windows locks a running executable, so a small
/// batch script waits for this process to exit, swaps the file, and starts the new build.
fn install_update(app: &AppHandle) {
    let Some((update, bytes)) = host(app).downloaded.take() else { return };
    let version = update.version.clone();
    log(&format!("installing update {version}"));
    match stage_portable_update(&version, &bytes) {
        Ok(()) => {
            log("update staged, restarting");
            app.exit(0);
        }
        Err(error) => {
            log(&format!("update install failed: {error}"));
            set_update(app, UpdateState::Failed);
        }
    }
}

/// Writes the downloaded exe next to a script that swaps it in once this process is gone. The
/// single-file build has no installer to run, so the new exe replaces the old one in place.
#[cfg(windows)]
fn stage_portable_update(version: &str, bytes: &[u8]) -> Result<(), String> {
    use std::os::windows::process::CommandExt;

    let target = std::env::current_exe().map_err(|error| error.to_string())?;
    let dir = std::env::temp_dir().join("Pudding-update");
    fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    let staged = dir.join(format!("Pudding-{version}.exe"));
    fs::write(&staged, bytes).map_err(|error| error.to_string())?;

    // cmd expands %NAME%, so double any % that a user name or folder might contain.
    let flat = |path: &std::path::Path| path.display().to_string().replace('%', "%%");
    let script = dir.join("apply-update.cmd");
    let body = format!(
        "@echo off\r\n\
         :wait\r\n\
         tasklist /FI \"PID eq {pid}\" 2>nul | find \"{pid}\" >nul\r\n\
         if not errorlevel 1 (\r\n\
         \x20 timeout /t 1 /nobreak >nul\r\n\
         \x20 goto wait\r\n\
         )\r\n\
         move /y \"{staged}\" \"{target}\" >nul 2>&1\r\n\
         if errorlevel 1 (\r\n\
         \x20 echo failed> \"%~dp0result.txt\"\r\n\
         ) else (\r\n\
         \x20 echo ok> \"%~dp0result.txt\"\r\n\
         \x20 start \"\" \"{target}\"\r\n\
         )\r\n\
         del \"%~f0\"\r\n",
        pid = std::process::id(),
        staged = flat(&staged),
        target = flat(&target),
    );
    fs::write(&script, body).map_err(|error| error.to_string())?;
    std::process::Command::new("cmd")
        .arg("/C")
        .arg(&script)
        .creation_flags(0x0800_0000) // CREATE_NO_WINDOW
        .spawn()
        .map_err(|error| error.to_string())?;
    Ok(())
}

#[cfg(not(windows))]
fn stage_portable_update(_version: &str, _bytes: &[u8]) -> Result<(), String> {
    Err("single-file updates are Windows-only".into())
}

fn start_update_checks(app: &AppHandle) {
    if is_prerelease(&app.package_info().version.to_string()) {
        return;
    }
    let app = app.clone();
    thread::spawn(move || {
        const EVERY: Duration = Duration::from_secs(6 * 60 * 60);
        thread::sleep(Duration::from_secs(15));
        // After a failure the next try comes in 30 min, then 1 h, 2 h, 4 h, and from then on
        // every 6 h as usual, so a short outage is caught up soon and a blocked network is not
        // asked over and over.
        let mut retry = Duration::from_secs(30 * 60);
        loop {
            let wait = if tauri::async_runtime::block_on(check_for_updates(app.clone(), false)) {
                retry = Duration::from_secs(30 * 60);
                EVERY
            } else {
                let wait = retry;
                retry = (retry * 2).min(EVERY);
                log(&format!("next update check in {} min", wait.as_secs() / 60));
                wait
            };
            thread::sleep(wait);
        }
    });
}

// MARK: Lifecycle

fn setup(app: &AppHandle) -> tauri::Result<()> {
    setup_job_object();
    let dir = app.path().app_data_dir()?;
    let _ = DATA_DIR.set(dir.clone());
    let version = app.package_info().version.to_string();
    let logging_ready = logging::init(&dir, &version);
    logging::log_event(
        LogLevel::Info,
        LogCategory::App,
        "setup",
        json!({
            "version": version,
            "pid": std::process::id(),
            "elevated": elevate::is_elevated(),
            "loggingMode": logging::mode().as_str(),
            "loggingReady": logging_ready
        }),
    );
    // PUDDING-FORK[F037] Record the exact browser switches this run used. Without it a later reader
    // cannot tell whether a run that stopped falling back had the mitigation flag or not.
    logging::log_event(
        LogLevel::Info,
        LogCategory::App,
        "browser_args",
        json!({
            "args": browser_args(),
            "heapMb": std::env::var("PUDDING_HEAP_MB").unwrap_or_else(|_| V8_HEAP_MB.to_string()),
            "rendererPlain": std::env::var("PUDDING_RENDERER")
                .map(|value| value.trim().eq_ignore_ascii_case("plain"))
                .unwrap_or(false),
        }),
    );
    perf::start(app.clone());
    app.manage(Mutex::new(Host {
        store: Store::open(dir.join("settings.json")),
        hook_ready: false,
        cats: HashMap::new(),
        petting: None,
        drag: None,
        pending_delta: (0.0, 0.0),
        last_pointer: None,
        size_fixes: 0,
        key_events: 0,
        held: HashMap::new(),
        last_held_check: Instant::now(),
        alt_since: None,
        alt_taken_over: false,
        alt_combo: false,
        autostart: if DEV { Mode::Off } else { autostart::current() },
        update: if is_prerelease(&app.package_info().version.to_string()) {
            UpdateState::Manual
        } else {
            UpdateState::Idle
        },
        downloaded: None,
        page_failed: false,
        hotkey_failed: None,
    }));
    // PUDDING-FORK[F046] 开机时按保存的设置登记一次；失败的组合键不影响启动，只在设置页提示。
    {
        let (enabled, combo) = {
            let h = host(app);
            let s = h.settings();
            (s.hotkey, s.hotkey_combo)
        };
        if let Err(error) = hotkey::apply(app, enabled, &combo) {
            log(&format!("hotkey failed: {error}"));
            logging::log_event(LogLevel::Warn, LogCategory::App, "hotkey_failed", json!({ "error": error }));
            host(app).hotkey_failed = Some(error);
        }
    }
    // Without its window Pudding still starts, so the tray menu can say what went wrong.
    if let Err(error) = create_panel(app, PANEL) {
        log(&format!("{PANEL} failed: {error}"));
        host(app).page_failed = true;
    }
    start_renderer_probes(app);
    start_window_probes(app);
    start_idle_trim();
    TrayIconBuilder::with_id(TRAY)
        .icon(Image::from_bytes(include_bytes!("../icons/tray.png"))?)
        .tooltip("Pudding")
        .show_menu_on_left_click(true)
        .build(app)?;
    start_pump(app);
    // Built after the hook came up, so a failed hook shows in the menu.
    rebuild_menu(app);
    if !is_prerelease(&app.package_info().version.to_string()) {
        start_update_checks(app);
    }
    sync_autostart(app);
    log(&format!("started v{} elevated={}", app.package_info().version, elevate::is_elevated()));
    Ok(())
}

fn main() {
    if !prepare_launch() {
        return;
    }
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(panel) = panel(app) {
                let _ = panel.show();
            }
        }))
        .plugin(tauri_plugin_updater::Builder::new().build())
        // PUDDING-FORK[F046] 全局显示/隐藏快捷键。
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .invoke_handler(tauri::generate_handler![host_message, trim_idle_memory, log_frontend])
        .on_menu_event(|app, event| on_menu(app, event.id().as_ref()))
        .setup(|app| Ok(setup(app.handle())?))
        .build(tauri::generate_context!())
        .expect("failed to start Pudding")
        .run(|_app, event| {
            // The app lives in the tray; closing the settings window must not quit it.
            if let RunEvent::ExitRequested { api, code: None, .. } = event {
                api.prevent_exit();
            }
        });
}
