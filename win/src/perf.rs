// Local diagnostic performance sampler.
//
// This module is intentionally std-only: it walks the Job Object that already owns every
// WebView2 helper and asks Windows for the same numbers Task Manager shows. Samples are sent
// through the bounded logger queue, so a blocked sampler can never stall the cat.

#[cfg(not(windows))]
pub fn start(_app: tauri::AppHandle) {}

#[cfg(windows)]
pub fn start(_app: tauri::AppHandle) {
    use crate::logging::{self, LogCategory, LogLevel, LogMode};
    use std::collections::HashMap;
    use std::time::{Duration, Instant};

    if logging::mode() == LogMode::Minimal {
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
                    LogMode::Minimal => return,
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
    let threads = thread_counts();
    let mut pids = crate::job_process_ids();
    let root = crate::browser_pid();
    if root != 0 {
        for pid in process_tree_ids(root) {
            if !pids.contains(&pid) {
                pids.push(pid);
            }
        }
    }
    for pid in pids {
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
            "handles": stats.handles,
            "threadCount": threads.get(&pid).copied().unwrap_or(0)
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

/// PUDDING-FORK[F037] Thread count per process. A software-raster fallback shows up as the renderer
/// spawning several raster worker threads, so the count is the cheapest direct evidence that the
/// extra CPU is compositor/raster work rather than the JavaScript main thread.
#[cfg(windows)]
#[repr(C)]
struct ThreadEntry32 {
    size: u32,
    usage: u32,
    thread_id: u32,
    owner_pid: u32,
    base_pri: i32,
    delta_pri: i32,
    flags: u32,
}

#[cfg(windows)]
extern "system" {
    fn CreateToolhelp32Snapshot(flags: u32, process_id: u32) -> isize;
    fn Thread32First(snapshot: isize, entry: *mut ThreadEntry32) -> i32;
    fn Thread32Next(snapshot: isize, entry: *mut ThreadEntry32) -> i32;
}

#[cfg(windows)]
fn thread_counts() -> std::collections::HashMap<u32, u32> {
    const TH32CS_SNAPTHREAD: u32 = 0x0000_0004;
    let mut counts = std::collections::HashMap::new();
    unsafe {
        let snapshot = CreateToolhelp32Snapshot(TH32CS_SNAPTHREAD, 0);
        if snapshot == 0 || snapshot == -1 {
            return counts;
        }
        let mut entry: ThreadEntry32 = std::mem::zeroed();
        entry.size = std::mem::size_of::<ThreadEntry32>() as u32;
        let mut ok = Thread32First(snapshot, &mut entry) != 0;
        while ok {
            *counts.entry(entry.owner_pid).or_insert(0u32) += 1;
            entry.size = std::mem::size_of::<ThreadEntry32>() as u32;
            ok = Thread32Next(snapshot, &mut entry) != 0;
        }
        let _ = CloseHandle(snapshot);
    }
    counts
}

/// PUDDING-FORK[F037] Parent/child map from a Toolhelp process snapshot. Used only when the Job
/// Object did not inherit the WebView2 helpers (an elevated launch can reparent the browser
/// process to explorer.exe), so the tree is rebuilt from the pid WebView2 itself reported.
#[cfg(windows)]
#[repr(C)]
struct ProcessEntry32 {
    size: u32,
    usage: u32,
    process_id: u32,
    default_heap_id: usize,
    module_id: u32,
    thread_count: u32,
    parent_pid: u32,
    base_pri: i32,
    flags: u32,
    exe_file: [u16; 260],
}

#[cfg(windows)]
extern "system" {
    fn Process32First(snapshot: isize, entry: *mut ProcessEntry32) -> i32;
    fn Process32Next(snapshot: isize, entry: *mut ProcessEntry32) -> i32;
}

#[cfg(windows)]
fn process_tree_ids(root: u32) -> Vec<u32> {
    use std::collections::HashMap;
    const TH32CS_SNAPPROCESS: u32 = 0x0000_0002;
    if root == 0 {
        return Vec::new();
    }
    let mut children: HashMap<u32, Vec<u32>> = HashMap::new();
    unsafe {
        let snapshot = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
        if snapshot == 0 || snapshot == -1 {
            return Vec::new();
        }
        let mut entry: ProcessEntry32 = std::mem::zeroed();
        entry.size = std::mem::size_of::<ProcessEntry32>() as u32;
        let mut ok = Process32First(snapshot, &mut entry) != 0;
        while ok {
            children
                .entry(entry.parent_pid)
                .or_default()
                .push(entry.process_id);
            entry.size = std::mem::size_of::<ProcessEntry32>() as u32;
            ok = Process32Next(snapshot, &mut entry) != 0;
        }
        let _ = CloseHandle(snapshot);
    }
    let mut out = vec![root];
    let mut index = 0;
    while index < out.len() {
        if let Some(kids) = children.get(&out[index]) {
            for &kid in kids {
                if !out.contains(&kid) {
                    out.push(kid);
                }
            }
        }
        index += 1;
    }
    out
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
