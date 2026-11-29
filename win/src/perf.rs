// Local diagnostic performance sampler.
//
// This module is intentionally std-only: it walks the Job Object that already owns every
// WebView2 helper and asks Windows for the same numbers Task Manager shows. Samples are sent
// through the bounded logger queue, so a blocked sampler can never stall the cat.

#[cfg(not(windows))]
pub fn start(_app: tauri::AppHandle) {}

#[cfg(windows)]
pub fn start(app: tauri::AppHandle) {
    use crate::logging::{self, LogCategory, LogLevel, LogMode};
    use std::collections::HashMap;
    use std::time::{Duration, Instant};

    if logging::mode() == LogMode::Off {
        return;
    }

    let _ = std::thread::Builder::new()
        .name("pudding-perf".into())
        .spawn(move || {
            let mut previous_cpu: HashMap<u32, u64> = HashMap::new();
            let mut last_sample = Instant::now();
            loop {
                let mode = logging::mode();
                let interval = match mode {
                    LogMode::Diagnostic => Duration::from_secs(5),
                    LogMode::Standard => Duration::from_secs(30),
                    LogMode::Off => return,
                };
                let snapshot = sample(&mut previous_cpu, &mut last_sample);
                logging::log_event(LogLevel::Info, LogCategory::Perf, "process_tree", snapshot);
                std::thread::sleep(interval);
            }
        });
}

#[cfg(windows)]
fn sample(
    previous_cpu: &mut std::collections::HashMap<u32, u64>,
    last_sample: &mut std::time::Instant,
) -> serde_json::Value {
    use serde_json::json;
    use std::time::Instant;

    let now = Instant::now();
    let elapsed_ms = now.duration_since(*last_sample).as_millis().max(1) as f64;
    *last_sample = now;

    let mut processes = Vec::new();
    let mut total_working_set = 0u64;
    let mut total_private = 0u64;
    for pid in crate::job_process_ids() {
        let Some(stats) = process_stats(pid) else { continue };
        let cpu_percent = previous_cpu
            .get(&pid)
            .map(|previous| {
                let delta = stats.cpu_100ns.saturating_sub(*previous);
                delta as f64 / (elapsed_ms * 10_000.0) * 100.0
            })
            .unwrap_or(0.0);
        previous_cpu.insert(pid, stats.cpu_100ns);
        total_working_set += stats.working_set;
        total_private += stats.private_bytes;
        processes.push(json!({
            "pid": pid,
            "role": if pid == std::process::id() { "main" } else { "webview" },
            "workingSet": stats.working_set,
            "privateBytes": stats.private_bytes,
            "cpuPercentOneCore": (cpu_percent * 100.0).round() / 100.0,
            "handles": stats.handles
        }));
    }

    json!({
        "elapsedMs": elapsed_ms.round() as u64,
        "processCount": processes.len(),
        "totalWorkingSet": total_working_set,
        "totalPrivateBytes": total_private,
        "processes": processes
    })
}

#[cfg(windows)]
struct ProcessStats {
    working_set: u64,
    private_bytes: u64,
    cpu_100ns: u64,
    handles: u32,
}

#[cfg(windows)]
#[repr(C)]
struct FileTime {
    low: u32,
    high: u32,
}

#[cfg(windows)]
#[repr(C)]
struct ProcessMemoryCountersEx {
    cb: u32,
    page_fault_count: u32,
    peak_working_set_size: usize,
    working_set_size: usize,
    quota_peak_paged_pool_usage: usize,
    quota_paged_pool_usage: usize,
    quota_peak_non_paged_pool_usage: usize,
    quota_non_paged_pool_usage: usize,
    pagefile_usage: usize,
    peak_pagefile_usage: usize,
    private_usage: usize,
}

#[cfg(windows)]
#[link(name = "kernel32")]
extern "system" {
    fn OpenProcess(
        desired_access: u32,
        inherit_handle: i32,
        process_id: u32,
    ) -> isize;
    fn CloseHandle(handle: isize) -> i32;
    fn GetProcessTimes(
        process: isize,
        creation_time: *mut FileTime,
        exit_time: *mut FileTime,
        kernel_time: *mut FileTime,
        user_time: *mut FileTime,
    ) -> i32;
    fn GetProcessHandleCount(process: isize, handle_count: *mut u32) -> i32;
}

#[cfg(windows)]
#[link(name = "psapi")]
extern "system" {
    fn GetProcessMemoryInfo(
        process: isize,
        counters: *mut ProcessMemoryCountersEx,
        cb: u32,
    ) -> i32;
}

#[cfg(windows)]
fn process_stats(pid: u32) -> Option<ProcessStats> {
    const PROCESS_QUERY_LIMITED_INFORMATION: u32 = 0x1000;

    unsafe {
        let handle = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if handle == 0 {
            return None;
        }
        let mut memory: ProcessMemoryCountersEx = std::mem::zeroed();
        memory.cb = std::mem::size_of::<ProcessMemoryCountersEx>() as u32;
        let memory_ok = GetProcessMemoryInfo(handle, &mut memory, memory.cb);

        let mut creation: FileTime = std::mem::zeroed();
        let mut exit: FileTime = std::mem::zeroed();
        let mut kernel: FileTime = std::mem::zeroed();
        let mut user: FileTime = std::mem::zeroed();
        let times_ok = GetProcessTimes(handle, &mut creation, &mut exit, &mut kernel, &mut user);

        let mut handles = 0u32;
        let handles_ok = GetProcessHandleCount(handle, &mut handles);
        let _ = CloseHandle(handle);

        if memory_ok == 0 || times_ok == 0 {
            return None;
        }
        let filetime = |value: &FileTime| -> u64 {
            ((value.high as u64) << 32) | value.low as u64
        };
        Some(ProcessStats {
            working_set: memory.working_set_size as u64,
            private_bytes: memory.private_usage as u64,
            cpu_100ns: filetime(&kernel) + filetime(&user),
            handles: if handles_ok == 0 { 0 } else { handles },
        })
    }
}
