# Pudding 本地诊断日志设计

> 版本：v1.0（M1 logging-core 契约）
> 目标：在不影响桌面猫交互、内存和 CPU 的前提下，把排查窗口、WebView2、输入、设置和更新问题所需的证据留在本机。

## 1. 原则

1. **本地优先**：日志只写 `%APPDATA%\com.weng5040.pudding\`，不联网、不上传、不包含用户输入内容。
2. **正式版精简**：`minimal` 档不创建 session，也不写 JSONL；旧 `log.txt` / `status.txt` 继续保留，启动与错误等关键事件仍在。
3. **异步有界**：业务线程只做 `try_send`，由单独日志线程批量写盘；队列满时丢 `trace/debug`，不阻塞 UI。
4. **可关闭**：任何日志异常只退回 `log.txt`，不能影响主程序启动、窗口和输入钩子。
5. **可验证**：每一档都有 CPU、内存、磁盘和文件轮换预算，PR 必须贴实测数据。

## 2. 目录结构

```
%APPDATA%\com.weng5040.pudding\
├─ log.txt                 # 旧兼容日志，保留
├─ status.txt              # 状态行，保留
└─ logs\
   └─ session-YYYYMMDD-HHMMSS-PID\
      ├─ manifest.json     # 会话元信息
      ├─ app.jsonl         # 启动、生命周期、通用事件
      ├─ perf.jsonl        # CPU/内存/进程树/帧率（M2）
      ├─ web.jsonl         # 前端错误、长任务、renderer（M3）
      ├─ input.jsonl       # 输入事件聚合（M2/M3）
      ├─ settings.jsonl    # 设置变更（M2）
      ├─ update.jsonl      # 更新检查/下载/安装（M2）
      ├─ window.jsonl      # 页面加载、窗口创建/隐藏/关闭
      ├─ crash.jsonl       # JS 错误、WebGL 丢失、崩溃
      └─ export.zip        # 用户手动导出时生成（M4）
```

单文件超过 4 MB 时改名为 `<name>.old.jsonl`，只保留上一份，避免日志无限增长。`log.txt` 继续沿用现有 1 MB 轮换。

## 3. JSONL 记录格式

每行一个独立 JSON 对象：

```json
{
  "ts": "2026-11-30T06:14:07.123Z",
  "seq": 1,
  "session": "20261130-061407-1234",
  "level": "info",
  "cat": "app",
  "event": "setup",
  "data": {"version": "0.0.7-beta.1", "pid": 1234}
}
```

字段：

| 字段 | 类型 | 说明 |
|---|---|---|
| `ts` | string | UTC ISO 8601，毫秒精度 |
| `seq` | number | 会话内单调递增，写线程分配 |
| `session` | string | 会话 id，等于目录名中的 `YYYYMMDD-HHMMSS-PID` |
| `level` | string | `error`、`warn`、`info`、`debug`、`trace` |
| `cat` | string | `app`、`perf`、`web`、`input`、`settings`、`update`、`window`、`crash` |
| `event` | string | 稳定事件名，如 `setup`、`page_ready`、`trim_idle_memory` |
| `data` | object | 事件专属字段，不放自由文本大段内容 |

级别语义：

- `error`：用户可见功能失败，必须保留。
- `warn`：可恢复异常，例如页面 30 秒未响应。
- `info`：生命周期和关键动作。
- `debug`：诊断模式下的细节。
- `trace`：高频或体积大的采样。

## 4. 三档模式

| 模式 | 采集 | 用途 |
|---|---|---|
| `minimal` | 不创建 JSONL session；启动、错误等关键事件仍写 `log.txt` | **正式版固定** |
| `standard` | 生命周期、错误、设置、更新；性能每 30 秒一次摘要（M2） | 保留档位，当前策略未使用 |
| `diagnostic` | 性能 5 秒采样；前端错误、长任务、窗口与可见性全开 | **测试版固定** |

`minimal` 原名 `off`，改名是因为「关闭」容易被理解成「一点日志都不写」——实际 `log.txt` 一直在记录。

### 模式由版本决定（F040）

不再读取配置文件，也不看环境变量，规则只有一条、与检查更新共用同一个判据：

```text
version 含 '-'（预发布，如 0.0.7-beta.7 / 0.0.7-rc.1） -> diagnostic
version 不含 '-'（正式版，如 0.0.7 / 0.0.6+test.1）      -> minimal
```

- 设置页只**只读显示**当前模式，不提供手动切换，避免正式版被误开日志。
- `standard` 档位与采集逻辑保留，将来若要启用只需改 `mode_for_version` 的返回值。
- `log_config.json` 与 `PUDDING_LOG_MODE` 已废弃，旧文件留在磁盘上也不会被读取。

## 5. 采集内容

### M1 logging-core（本阶段）

- `manifest.json`：版本、PID、启动时间、模式、OS/CPU 架构。
- `app.jsonl`：`setup`、`legacy`、`started`。
- `window.jsonl`：`panel_created`、`page_ready`。
- `crash.jsonl`：M3 写入前端错误、未处理 Promise、WebGL context lost。
- 旧 `log()` 仍写 `log.txt`，并镜像为 `app.jsonl` 的 `legacy` 事件。

### M2 logging-perf

- 已实现：Job Object 内 WebView2 子进程 PID、角色、Working Set、Private Bytes、单核 CPU 百分比、句柄数；标准 30 秒、诊断 5 秒采样。
- 已实现：`sleep`、调度方式（rAF / setTimeout）、fps、frame p95、long task 数与 renderer.info 每 10 秒聚合。
- 已实现：`trim_idle_memory` 实际回收到的进程数。
- 规划后续：线程数、返回码逐 PID 明细、日志自监控（`queue_depth`、`dropped_events`、`flush_ms`、`write_bytes`、`write_errors`）。

### M3 logging-web

- 已实现：`window.onerror`、`unhandledrejection`、`webglcontextlost`、`console.error`、页面可见性与 PerformanceObserver long task。
- 已实现：主面板每 10 秒聚合帧数、fps、p95、长任务数、hit、sleep、pose、renderer.info。
- 批量走 `log_frontend(events)` IPC，前端队列上限 32 条 / 2 秒批量发送，禁止每帧 `postMessage`。

### M4 logging-ui

- 已实现：设置页「系统」页新增「诊断日志」卡，显示当前模式、session、日志目录、队列丢弃数；提供「打开日志目录」「导出当前会话」按钮。
- 已实现：导出通过 PowerShell `Compress-Archive` 生成当前 session 的 `export.zip`，不引入额外 crate。
- F040 起：日志模式改为随版本自动决定（测试版 `diagnostic` / 正式版 `minimal`），卡片只读显示，手动切换已移除；`minimal` 时两个按钮置灰。

## 6. 性能预算

| 指标 | 标准模式 | 诊断模式 |
|---|---:|---:|
| 启动额外耗时 | < 50 ms | < 100 ms |
| 空闲 CPU 额外占用 | < 0.1 个百分点 | < 0.5 个百分点 |
| 活跃 CPU 额外占用 | < 0.3 个百分点 | < 1 个百分点 |
| 日志模块内存 | < 5 MB | < 15 MB |
| 帧率影响 | < 0.5% | < 2% |
| 磁盘写入 | < 1 MB/分钟 | < 5 MB/分钟 |

每个 PR 构建后，用 `tools/perf/measure.ps1`（M2 补）或手工任务管理器/Argus 记录关闭、标准、诊断三组数据，贴到 PR 描述。

## 7. 失败与降级

- 日志目录创建失败：`init` 返回 false，应用照常启动。
- 队列满：优先丢 `trace`/`debug`，`error` 退回 `log.txt`。
- 写文件失败：丢弃该条，不 panic；下一轮重新尝试。
- 日志线程 panic：不影响主线程；`log.txt` 仍可用。
- 诊断模式超时：M4 由前端/后端定时把模式切回 `standard` 或 `minimal`。

## 8. 开发与合并节奏

```text
beta
  └─ feat/logging-core        # M1 本 PR
       ├─ feat/logging-perf   # M2
       ├─ feat/logging-web    # M3
       └─ feat/logging-ui     # M4
```

- 每个 PR 只改一个关注点，目标分支 `beta`。
- 每次 PR 构建 `Build / windows`，只下载 artifact 本地测试，不发布 Release。
- 合入 `beta` 后累积到 `v0.0.7-beta.N`，浸泡 1–3 天。
- 稳定后才 `beta → main`，合并后打正式 tag。

## 9. M1 验收标准

- `minimal` 档不创建 `logs/session-*`，应用启动正常，`log.txt` 仍有启动记录。
- 预发布版本（如 `0.0.7-beta.7`）启动时创建 session，`manifest.json` 的 `mode` 为 `diagnostic`，字段完整。
- 正式版启动时 `mode` 为 `minimal`，不创建 session。
- 启动后 `app.jsonl` 至少有 `setup`、`legacy`、`panel_created`、`page_ready` 事件。
- JSONL 每行可被 `JSON.parse`，字段符合第 3 节。
- 单文件超过 4 MB 能轮换到 `<name>.old.jsonl`。
- `cargo test --manifest-path win/Cargo.toml logging::tests` 通过（GitHub Actions Windows 环境）。
- `node --check web/*.js` 与 `git diff --check` 通过。
- PR 描述附构建 run、artifact 路径和本地启动截图/日志片段。
