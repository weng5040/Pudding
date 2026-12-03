# Changelog

本项目的主要变更记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

## [Unreleased]

## [0.0.8-beta.1] - 2026-12-03

测试版。这一版把上一轮修的几个小毛病（尾巴拍键、摸猫踩奶、咖啡杯接缝、猫窗口被外部关掉）和全局显示/隐藏快捷键一起发出来。

### Added

- 全局显示/隐藏快捷键（台账 F046）：新增 `win/src/hotkey.rs` 与设置页「桌面 → 快捷键」卡。打开后在任何程序里按组合键（默认 `Control+Alt+KeyK`）即可把猫藏起来或叫回来，组合键可在设置页点一下重新录制；默认关闭，注册失败时设置页会显示原因。

### Fixed

- 清掉第二只猫功能在 Windows 侧留下的死代码：`web/behavior.js` 的 `swatFriend()`、`friendNear` 判定、空闲小动作里的「拍小伙伴 / 冲它眨眼」分支与视线里的 `S.friend` 分支，`startScene` 时长表里的 `swat`；`web/life.js` 里「第二只猫会调用 `setPersist(false)`」的注释；`win/src/main.rs` 的 `default_origin` 里「非 `panel` 就摆到主猫左侧」的分支。这些分支在 `S` 没有 `friend` 字段、`window.cat` 不导出 `friend` 之后永远进不去。`linux/`、`mac/` 的第二只猫源码按 F001 保留为未来适配接口。
- 猫窗口被别的程序（任务管理器、误点的 Alt+F4、会发 `WM_CLOSE` 的脚本）关掉后从桌面彻底消失、只剩一个没有窗口的后台进程，只能重启（台账 F044）：`create_panel` 没注册 `CloseRequested`，Tauri 默认真的销毁窗口，而进程又被 `prevent_exit` 拦住不退出。改为在 `create_panel` 里 `api.prevent_close()` 并记一条 `panel_close_blocked` 日志，窗口保持原样
- 咖啡杯把手与杯身接缝处露出一条奶白细缝（台账 F043）：把手是独立的一段 `TorusGeometry`，两层描边壳在交界处各自往外扩，奶白壳从缝里透出来。杯身与把手的描边壳改为不写深度，并用只写深度的背面材质给两层奶白壳各预写一遍深度；`setOpacity` 淡出时预写材质同步停写深度
- 摸头呼噜时左爪被鼠标拽走、只剩右爪踩奶（台账 F042）：`mousing(t)` 只判 `mouseDown` 与 `lastMouse`，抚摸时手在猫身上移动会不停刷新 `lastMouse`，左爪在 `pawPose` 被提前踢出，走不到呼噜踩奶分支。`mousing` 增加 `!S.petting`，摸猫期间不再把左爪交给鼠标
- 「戳你一下」小剧场里，猫用尾巴拍完空格后键帽一直压着不放（台账 F041）：`tailPat` 把 `down` 置 true 后从不复位，`updateTailTap` 的 `pressing` 恒为 true，`tailTap.key` 永远清不掉。新增 `tailTap.physical` 区分真实按键与小剧场里的尾巴敲键，小剧场路径当场复位，并加一条只对非真实按键生效的 2 秒兜底

## [0.0.7] - 2026-12-02

首个从 `beta` 转正的 v0.0.7 正式版。这一版把上一轮排查出的性能问题收尾，并把日志与文档整理到位。

### Added

- 主循环改为单一帧率档位 + 自动 vsync 对齐（台账 F039）：用原始 rAF 间隔估计刷新率，每秒重算倍数 `stride = max(1, floor(刷新率 / 60))`，按「刷新周期 × stride」节流，保证帧率不低于 60 fps。144 Hz → 72 fps、120 Hz → 60 fps、90 Hz → 90 fps、240 Hz → 60 fps；`frame_summary` 增加 `vsync`（`hz` / `stride` / `targetFps`）
- `labelCache` 改为有上限的 LRU（64 条，深睡收缩到 32 条），淘汰时 `tex.dispose()` 释放 GPU 纹理（台账 F038）
- 诊断日志新增渲染探针 `renderer_probe`（DevTools `Performance.getMetrics` 36 项 + `Runtime.getHeapUsage` + `Memory.getDOMCounters`）与 `frame_summary.workMs`（每帧 `update` / `hover` / `render` 三段 p50 / p95）
- `frame_summary` 补 `gpu`（适配器名、上下文丢失、上下文属性）、`visibility`、`viewport`、`rafLoop`，用于区分「GPU 加速降级」与「窗口不可见」
- `docs/DEVELOPMENT.md`：本地构建命令、`?dev` 调试接口、代码约束、上游对齐流程、CI 会跑什么

### Changed

- **渲染进程 CPU 阶跃的元凶已定位并修复**：V8 堆上限 `--max-old-space-size=48` 低于页面实际 live set（约 45 MB `total` / 20 MB `used`），V8 反复触发 major GC，渲染进程 CPU 从约 30% 涨到 250–390%，而 fps、drawcall、三角形数、GPU 适配器全程不变。上限提到 128 MB（`V8_HEAP_MB`，可用 `PUDDING_HEAP_MB` 覆盖）。按「堆上限 ≥ 3 × `jsMem.used` 的 p99」这条硬规则，实测 p99 为 38.1 MB；64 MB / 48 MB 两档放弃
- 重新引入 PR #46 的内存优化（台账 F024 / F025 / F026 / F027）；帧率相关的三档分档仍保持回退，由单一档位 + vsync 整数倍节流取代。F027 新增宿主侧 `start_idle_trim`，每 30 秒主动 trim 一次
- 日志模式改为随版本自动决定（台账 F040）：测试版固定记录诊断日志，正式版固定用精简档，判据与检查更新共用 `is_prerelease`。设置页「诊断日志」卡改为只读显示当前模式；`log_config.json` 与 `PUDDING_LOG_MODE` 不再被读取
- 正式版档位从 `off` 改名为 `minimal`（显示为「精简（正式版）」）：原名字容易被理解成「一点日志都不写」，实际 `log.txt` 一直记录启动、错误等关键事件
- 文档精简：`CONTRIBUTING.md` 76 行 → 9 行、`SECURITY.md` 67 行 → 16 行、`CODE_OF_CONDUCT.md` 31 行 → 9 行，均为中英对照；删除 1.4 MB 的 `assets/pudding.gif` 与两个只用于生成它的脚本

### Fixed

- 固定 60 fps 在 144 / 240 Hz 屏上不是 vsync 整数倍，约三分之一的帧被推到下一格，`frameP95Ms` 从 16.7 ms 恶化到 23.4 ms；改按整数倍节流后实测 144 Hz 屏为 72 fps、p95 14.0 ms（台账 F039）
- `chrome.log` 改为按需开启（`PUDDING_CHROME_LOG=1`）：WebView2 的浏览器进程只要见到任何形式的 `--enable-logging` 都会分配控制台，`=file` 只决定同时写文件、挡不住黑框
- 诊断日志的 JSONL 写入存在刷新时机缺陷：`writer_loop` 只在 `recv_timeout` 超时分支检查 `FLUSH_INTERVAL`，事件密集时 `BufWriter` 长时间不落盘，表现为 `perf.jsonl` / `app.jsonl` 为 0 字节或文件消失。改为每轮循环结束都检查一次刷新间隔
- 设置页「诊断日志」卡的会话目录是长串无空格路径，会把卡片撑出横向滚动条：`.hint` 与 `.value` 加 `overflow-wrap: anywhere`，`.head` 允许换行
- 主循环局部变量 `busy` 改名为 `deepSleep`：它表示「深睡」，而 `frame_summary.busy` 表示「走 rAF」，两者语义相反
- 多键按住时松开最新键后爪子先收爪再伸出；多字符键帽提示（`esc`、`space`、`Backspace`）过宽被裁切；键盘居中后鼠标越过画布左边界；右键 / 中键 / 滚轮动画不显示；猫咪未固定在画布水平中轴

## [0.0.7-beta.8] - 2026-12-02

### Changed

- 日志模式改为随版本自动决定（台账 F040）：测试版（版本号含 `-`，如 `0.0.7-beta.7`）固定记录诊断日志，正式版固定用精简档，判据与检查更新共用 `is_prerelease`。设置页「诊断日志」卡改为只读显示当前模式，不再提供精简 / 标准 / 诊断的手动切换；精简档下「打开日志目录」「导出当前会话」置灰。`log_config.json` 与 `PUDDING_LOG_MODE` 不再被读取
- 正式版档位从 `off` 改名为 `minimal`（显示为「精简（正式版）」）：原名字容易被理解成「一点日志都不写」，实际 `log.txt` 一直记录启动、错误等关键事件，只是不创建诊断会话

### Fixed

- 设置页「诊断日志」卡的会话目录是长串无空格路径，会把卡片撑出横向滚动条：`.hint` 与 `.value` 加 `overflow-wrap: anywhere`，`.head` 允许换行

## [0.0.7-beta.7] - 2026-12-02

### Added

- 主循环改为单一帧率档位 + 自动 vsync 对齐（台账 F039）：用原始 rAF 间隔估计刷新率，每秒重算倍数 `stride = max(1, floor(刷新率 / 60))`，按「刷新周期 × stride」节流，保证帧率不低于 60 fps。144 Hz → 72 fps、120 Hz → 60 fps、90 Hz → 90 fps、240 Hz → 60 fps；`frame_summary` 增加 `vsync`（`hz` / `stride` / `targetFps`）
- 固定 60 fps 在 144 / 240 Hz 屏上不是 vsync 整数倍，约三分之一的帧被推到下一格，`frameP95Ms` 从 16.7 ms 恶化到 23.4 ms；改按整数倍节流后实测 144 Hz 屏为 72 fps、p95 14.0 ms（台账 F039）
- `labelCache` 改为有上限的 LRU（64 条，深睡收缩到 32 条），淘汰时 `tex.dispose()` 释放 GPU 纹理（台账 F038）

### Fixed

- `chrome.log` 改为按需开启（`PUDDING_CHROME_LOG=1`）：WebView2 的浏览器进程只要见到任何形式的 `--enable-logging` 都会分配控制台，`=file` 只决定同时写文件、挡不住黑框，因此默认不再传该参数
- **渲染进程 CPU 阶跃的元凶已定位并修复**：V8 堆上限 `--max-old-space-size=48` 低于页面实际 live set（约 45 MB `total` / 20 MB `used`），V8 反复触发 major GC，渲染进程 CPU 从约 30% 涨到 250–390%，而 fps、drawcall、三角形数、GPU 适配器全程不变。上限从 48 MB 提到 128 MB（`V8_HEAP_MB`，可用 `PUDDING_HEAP_MB` 覆盖）。按「堆上限 ≥ 3 × `jsMem.used` 的 p99」这条硬规则，实测 p99 为 38.1 MB，128 MB 是安全下限；64 MB / 48 MB 两档放弃。四小时长跑复核：渲染进程 CPU 中位 17.3%、峰值 47.7%，无阶跃，`jsMem.used` 峰值 41.8 MB
- 诊断日志的 JSONL 写入存在刷新时机缺陷：`writer_loop` 只在 `recv_timeout` 超时分支检查 `FLUSH_INTERVAL`，事件密集时 `BufWriter` 长时间不落盘，表现为 `perf.jsonl` / `app.jsonl` 为 0 字节或文件消失。改为每轮循环结束都检查一次刷新间隔

### Changed

- 重新引入 PR #46 的内存优化（台账 F024 / F025 / F026 / F027），帧率相关（F032 / F033 的三档分档）仍保持回退，由 F039 的单一档位 + vsync 整数倍节流取代。二分实测：48 MB 与 64 MB 必现阶跃，96 MB 与 128 MB 不出现；四项全开 + 128 MB 跑 25.4 分钟无阶跃，渲染进程 CPU 中位 31.9%、峰值 44.4%，工作集中位 92.5 MB（基线 165 MB）
- F027 新增宿主侧 `start_idle_trim`：原实现只在深睡分支调用 `trim_idle_memory`，基线帧率永远是 rAF 时该路径永不触发，改为宿主每 30 秒主动 trim 一次
- F026 的渲染器开关从 `window.__PUDDING_BISECT` 改为 `window.__PUDDING_RENDERER`，保留 `PUDDING_RENDERER=plain` 作为退回上游渲染器的 A/B 逃生口

## [0.0.7-beta.6] - 2026-12-01

### Changed

- **回退 PR #46 及之后的全部性能优化**（台账 F024 / F025 / F026 / F027 / F032 / F033），回到 KeyCat 上游的默认行为。原因：本地对照测试确认渲染进程会在启动 10–15 分钟后出现 CPU 阶跃（从 ~25% 涨到 250–390%，单帧成本涨约 9 倍，帧率与 drawcall 不变），而这批优化是唯一在时间上与阶跃同步引入的改动；回退后跑满 14 分 29 秒，渲染进程 CPU 中位 58%、峰值 101%，阶跃不再出现。
  - F024 浏览器精简参数与 48MB V8 堆上限 → 移除，回到 KeyCat 原始参数（F037 的遮挡/后台化规避参数一并移除）；
  - F025 `SetMemoryUsageTargetLevel(LOW)` → 不再调用；
  - F026 `stencil:false` / `powerPreference:'low-power'` / DPR 上限 1.5 → 回到上游默认；
  - F027 工作集 trim → `trim_idle_memory` 只记录 `{"trimmed":0,"disabled":"baseline"}`，不再回收内存；Job Object 保留，因为 F029 的进程采样依赖它；
  - F032 / F033 / F054 分档帧率 → 恢复上游「永远 `requestAnimationFrame`」的主循环，深睡不再降频。
- 代价：总工作集约 490–530 MB（优化版约 200 MB），渲染进程单进程 136–167 MB。内存优化将在后续版本中单独、逐项重新引入并验证。

### Added

- 诊断日志新增「GPU 合成回退」全套观测点（台账 F037）：浏览器参数追加遮挡/后台化相关开关并输出 Chromium 自身日志 `chrome.log`（`--enable-logging=file`，避免 GUI 进程弹控制台窗口）；`process_tree` 每个进程新增 `threadCount`；新增 `window_probe`（DWM cloak / 最小化 / 可见性 / 窗口矩形，每 30 秒）；`renderer_probe` 增加 `Page.getLayoutMetrics`；`frame_summary` 的 `renderer` 增加几何体/纹理/着色器程序计数并新增 `jsMem`；前端日志记录 `focus` / `blur` / `pageshow` / `pagehide` / `resize` 时间线；启动时记录一条 `browser_args`。
- 进程树采样兜底：用 `ICoreWebView2::BrowserProcessId` 记住浏览器进程号，再用 Toolhelp 快照按父子关系补全进程树。提权启动时 WebView2 的父进程会变成 `explorer.exe`，此前 Job Object 里只剩主进程，导致 `perf.jsonl` 采不到任何 WebView2 子进程。

## [0.0.7-beta.5] - 2026-12-01

### Added

- 诊断日志新增渲染探针 `renderer_probe`：面板每 60 秒通过 DevTools `Performance.getMetrics` 采集 36 项渲染计数（`ScriptDuration` / `TaskDuration` / `LayoutDuration` / `RecalcStyleDuration` / `V8CompileDuration` / `ProcessTime` / `ThreadTime` / `JSHeapUsedSize` 等），并附带 `Runtime.getHeapUsage` 与 `Memory.getDOMCounters`。累计值原样记录，读日志时算差分即可区分「JS 主线程变贵」与「合成 / 光栅线程变贵」（台账 F036）。
- `frame_summary` 新增 `workMs`：每帧 `update` / `hover` / `render` 三段耗时的 p50 与 p95，用来和进程 CPU 对照，判断单帧成本到底花在哪一段。
- 启动后记录一条 `system_info_unavailable`：`SystemInfo.getInfo` 属于浏览器级 DevTools 域，WebView2 只暴露页面 target，该调用会返回 `参数错误 (0x80070057)`；记下这条是为了说明「GPU 特性状态」这一路数据在本宿主上取不到，不是漏采。

## [0.0.7-beta.4] - 2026-11-30

### Added

- 诊断日志补渲染后端与窗口状态：`frame_summary` 新增 `gpu`（WebGL 实际选中的适配器名、上下文丢失次数与状态、上下文属性）、`visibility`（`visibilityState` / `hidden` / `hasFocus`）与 `viewport`（绘制缓冲尺寸、CSS 尺寸、DPR、`getPixelRatio()`），用于区分「GPU 加速在运行中降级」与「窗口不可见导致 GPU 合成停止」（台账 F035）。
- `frame_summary` 新增 `rafLoop` 字段，与 `busy` 同义；`busy` 保留以兼容已有日志解析。

## [0.0.7-beta.3] - 2026-11-30

### Changed

- `web/` 的混淆标识符整体还原为可读命名并补中文注释（PR #56，台账 F034）：`behavior.js`、`cat.js`、`keyboard.js`、`core.js`、`boards.js`、`custom.js`、`sound.js`、`gif.js`、`fur.js`、`tuning.js`、`life.js` 共 12 个文件；命名锚点为闭源前最后一个开源快照 `a9774b4`，除改名只补注释、统一引号和对象属性简写，运行行为不变。
- `web/behavior.js` 的 `loop()` 里局部变量 `busy` 改名为 `deepSleep`：它表示「深睡」，而 `frame_summary.busy` 表示「走 rAF」，两者语义相反，原名容易读错。
- 上游对照文档明确基线快照范围：`docs/fork-reports/keycat-v1.3.2-web.json` 只覆盖恢复目录的 `web-readable/`，对照新版本时 `--current` 也要指向等价的 `web-readable/`，否则会把 `src-tauri/` 算成新增文件。

## [0.0.7-beta.2] - 2026-11-30

### Added

- 本地诊断日志 M1（logging-core）：可选 `off` / `standard` / `diagnostic` 三档；按会话写入 `%APPDATA%\com.weng5040.pudding\logs\session-*\`，包含 `manifest.json` 和分类 JSONL；后台有界队列批量落盘，单文件 4 MB 轮换；默认关闭，旧 `log.txt` 继续保留。
- 本地诊断日志 M2（logging-perf）：按 Job Object 枚举全部 WebView2 子进程，标准模式每 30 秒、诊断模式每 5 秒采样 PID、角色、Working Set、Private Bytes、单核 CPU 百分比和句柄数写入 `perf.jsonl`；同时记录 `trim_idle_memory` 实际回收的进程数。
- 本地诊断日志 M3（logging-web/crash）：捕获页面 JS 错误、未处理 Promise、console.error、WebGL context lost、long task 与页面可见性；主面板每 10 秒聚合上报 fps、frame p95、调度方式、睡眠状态、hit 状态与 renderer.info。
- 本地诊断日志 M4（logging-ui）：设置页系统页新增诊断日志卡，可查看当前模式、session、日志目录与队列丢弃数，切换关闭 / 标准 / 诊断模式，打开日志目录并导出当前会话的 `export.zip`。

### Changed

- 轻量化：精简 WebView2 后台参数并限制 V8 堆为 48 MB；WebView2 启用官方低内存目标级别；WebGL 关闭 stencil、使用低功耗 GPU 偏好并把像素比上限降到 1.5。
- 分档帧率：有真实输入时跟随显示器刷新率且不设上限，空闲固定 60 fps，深睡固定 40 fps；定时器改用自校正截止时间，单帧超时不会把平均帧率拖低。busy 判定改为「1.5 秒内有真实输入」，避免空闲小动作把 `busyUntil` 一直续期导致高刷新率屏幕空转。

### Fixed

- 修复躺下和 Z 气泡每帧续期 `busyUntil`，导致睡眠时永远无法进入 `setTimeout/deepSleep`、也不执行 `trim_idle_memory` 的问题；睡眠动画不再阻止深睡，场景和 GIF 录制仍保持 rAF。

## [0.0.7-beta.1] - 2026-11-29

### Added

- 外观设置新增「悬停淡出」：鼠标移到猫身上时整只猫按帧平滑变淡，移开恢复；可调悬停透明度和淡出时长（默认关闭）。悬停透明度是相对上方「透明度」设置的比例，范围 0–100%；关闭悬停淡出时两个子项隐藏。
- 鼠标穿透新增「Alt 临时接管」：按住 Alt 达到设定时长（默认 3 秒）后临时恢复点击、拖动和右键菜单，松开立即恢复；Alt+F4 / Alt+Tab 等组合键不触发。
- 键盘设置新增「键盘布局」：支持 64 / 87 / 96 / 108 四种配列，键帽、外壳和配色保持现有外观，左右手按标准打字指法分配。
- 桌面新增「猫抓鼠标」开关：关闭后猫不再抓鼠标、鼠标道具收起、外壳停止投递鼠标移动；键盘自动居中到两只前脚之间，可微调左右位置。
- 外观新增「猫咪白边」与「键盘白边」宽度设置：猫咪白边 0–200%，键盘白边 0–300%，拖到 0 完全关闭描边壳。

### Changed

- Alt 接管成功时显示与猫同款的手绘气泡提示「Alt 接管中，可拖动」；接管期间即使开启悬停淡出，猫也保持为「透明度」设置的基础值，不再叠加变淡，松开 Alt 后按正常悬停逻辑恢复。
- 桌面布局改为鼠标/键盘联合对齐：`mouseCat=true` 时鼠标在键盘左侧固定区域活动，区域与键盘不重叠，两者整体中轴对齐猫咪；`mouseCat=false` 时只保留键盘并单独居中。

### Fixed

- 修复多键按住时松开最新键后爪子先收爪再伸出：上一键已按住超过 0.1s 时直接短移到该键，保持 A→S 与 S→A 的手感一致。
- 修复多字符键帽提示（如 `esc`、`space`、`Backspace`）固定过宽、靠近窗口边缘被裁切：按 `measureText` 自适应宽度，并在屏幕左右边缘自动内收。
- 修复键盘居中后鼠标越过画布左边界：鼠标底座与弹簧偏移均钳制在画布内。
- 修复鼠标右键/中键/滚轮动画不显示或统一显示左键动画：外壳按实际按钮名和滚轮方向发送事件，三端同步。
- 新增「手臂/爪子灰边」独立滑杆：猫咪白边不再连带控制两只前臂与前爪的灰色描边，两者可分别关闭。
- 猫咪固定在画布水平中轴：镜头以小猫身体中轴为基准，尾巴不参与居中计算；键盘初始位置同步居中。

## [0.0.6+test.1] - 2026-11-29

### Fixed

- 右键菜单补齐更新状态项：检查中、正在下载、重启并更新到 vX.Y.Z、检查失败重试、已是最新版本；自动更新下载完成后可以从托盘菜单直接安装。

## [0.0.6] - 2026-11-29

### Changed

- 设置窗口与自定义窗口统一为固定 555px 宽、高度可调；关闭只隐藏，重开时复用同一个 WebView2。
- 更新 Pudding 项目图标、Windows / Linux 应用图标、托盘图标与下载页图标，并补充 1200×630 社交预览图。
- 正式版继续使用 `tauri-plugin-updater` 检查稳定版更新。

### Removed

- 删除第二只猫、番茄钟、投喂罐罐、桌上杯子及全部相关开关、菜单入口和状态字段。

### Fixed

- 修复「捏一只猫…」和「定制键盘…」打开后白屏、关闭无响应的问题。
- 修复自定义页取色、选色、花纹开关没有实时预览的问题；新建自定义猫或键盘后自动启用。
- 修复设置页点击「检查更新」后没有状态提示的问题。

## [0.0.6-beta.2] - 2026-11-29

### Changed

- Beta / Pre-release 版本停用自动更新与后台定时检查；设置页改为提示手动到 GitHub Releases 下载最新测试版。
- 正式版继续使用 `tauri-plugin-updater` 检查稳定版更新。
- 更新 Pudding 项目图标、Windows / Linux 应用图标、托盘图标与下载页图标，并补充 1200×630 社交预览图。

## [0.0.6-beta.1] - 2026-11-29

### Added

- 新增 `docs/FORK_NOTES.md`：记录 Pudding 相对上游 KeyCat 的修改、精简和新增，统一使用 `PUDDING-FORK[Fxxx]` 标记。
- 新增 `docs/UPSTREAM_SYNC.md` 与 `tools/fork-sync/compare.mjs`：KeyCat 发新版本后生成新增 / 修改 / 删除文件报告，辅助选择性移植。

### Changed

- 深夜催睡（`nightOn`）默认改为关闭。
- 设置窗口与自定义窗口的关闭行为统一为隐藏窗口，重开时复用同一个 WebView2。
- 自定义窗口改为和设置窗口一致：固定 555px 宽、仅高度可调，默认 555×1111。

### Removed

- 删除第二只猫、番茄钟、投喂罐罐、桌上杯子及全部相关开关、菜单入口和状态字段。

### Fixed

- 修复「捏一只猫…」和「定制键盘…」打开后白屏、无法关闭的问题。
- 修复自定义页「取色」按钮无响应、取色/选色后桌面猫不刷新、花纹开关没有实时预览的问题；新建自定义猫或键盘后会自动启用。
- 修复设置页点击「检查更新」后没有状态提示的问题，检查中 / 已是最新 / 失败 / 可更新都会即时显示。

## [0.0.5-beta.1] - 2026-11-28

### Changed

- 发布策略改为「beta 集成分支 + main 稳定分支」：功能、修复、文档先进入 `beta`；测试版本发 `vX.Y.Z-beta.N` Pre-release；测试通过后经 `beta → main` 发布 PR 发正式版。
- `build.yml` 增加 beta/stable 通道校验：beta tag 必须来自 `beta` 分支，stable tag 必须来自 `main`，并自动标记 Pre-release / Latest。
- 新增 `Main PR Guard`，只允许 `beta` 分支向 `main` 发发布 PR。

### Fixed

- 设置窗口宽度固定为 555 物理像素、高度可拖动调整；关闭设置改为隐藏窗口，修复关闭后重新打开导致猫咪和输入监控卡死的问题。

## [0.0.4] - 2026-11-28

### Fixed

- 修复设置页所有选项点击后只写入 `key` / `value` 两个错误字段、实际设置不保存的问题；兼容单条设置、批量设置两种消息格式。
- 设置窗口固定为 555×1111，并禁止通过鼠标调整大小。

## [0.0.3] - 2026-11-28

### Changed

- 右键菜单改为新版结构：番茄钟、今日小结、养猫设置、隐私模式、鼠标穿透、隐藏、回到右下角、投喂罐罐、版本号、退出。
- 外观、桌面、习性和第二只猫等设置入口统一收进「养猫设置…」窗口。

## [0.0.2] - 2026-11-28

### Added

- 合并新版桌面猫前端：五页设置窗口、自定义猫（最多 8 只）、自定义键盘主题（最多 8 套）、投喂说明页。
- Windows 后端新增 `custom` 消息通道与设置快照推送，新增 `keySound`、`volume`、`mouseMirror` 等设置项。
- 托盘菜单新增「投喂罐罐…」「捏一只猫…」「定制键盘…」。

### Changed

- 设置窗口改为 760×680 的五页布局；菜单里的「调节反应…」改为「设置…」。
- 前端资源整体对齐新版实现，保留 Pudding 品牌与 Windows 单文件发布方式。

### Fixed

- 修正设置页与后端字段不一致的问题；避免设置状态推送时重复加锁。

## [0.0.1] - 2026-11-28

### Added

- 首个测试版：从 KeyCat 1.1.3 迁移并改名为 Pudding。
- 桌面猫核心互动：趴在键盘前跟随打字伸爪、追鼠标、摸头呼噜、休息提醒。
- 单文件绿色版分发：下载 `Pudding.exe` 即可运行，配置保存在 `%APPDATA%\com.weng5040.pudding\`。
- 单文件自动更新：minisign 验签，批处理自替换后重启。
- 发布资产：`Pudding.exe`、`Pudding.exe.sig`、`latest.json`、`SHA256SUMS`。

### Changed

- 当前只构建和发布 Windows 版；`mac/` 与 `linux/` 源码保留，但不进入 CI。
- 项目名称、图标、安装钩子与目录结构按 Pudding 重新整理。

### Notes

- 许可证：GPL-3.0。
- 上游 KeyCat 已于 2026-11-26 抹除历史并闭源；如果本地保留 `reference/upstream-1.3.2-decompiled` 参考目录/分支，仅作技术对照，不参与产品构建、不推送。

[Unreleased]: https://github.com/weng5040/Pudding/compare/v0.0.8-beta.1...HEAD
[0.0.8-beta.1]: https://github.com/weng5040/Pudding/releases/tag/v0.0.8-beta.1
[0.0.7]: https://github.com/weng5040/Pudding/releases/tag/v0.0.7
[0.0.7-beta.8]: https://github.com/weng5040/Pudding/releases/tag/v0.0.7-beta.8
[0.0.7-beta.7]: https://github.com/weng5040/Pudding/releases/tag/v0.0.7-beta.7
[0.0.7-beta.6]: https://github.com/weng5040/Pudding/releases/tag/v0.0.7-beta.6
[0.0.7-beta.5]: https://github.com/weng5040/Pudding/releases/tag/v0.0.7-beta.5
[0.0.7-beta.4]: https://github.com/weng5040/Pudding/releases/tag/v0.0.7-beta.4
[0.0.7-beta.3]: https://github.com/weng5040/Pudding/releases/tag/v0.0.7-beta.3
[0.0.7-beta.2]: https://github.com/weng5040/Pudding/releases/tag/v0.0.7-beta.2
[0.0.7-beta.1]: https://github.com/weng5040/Pudding/releases/tag/v0.0.7-beta.1
[0.0.6+test.1]: https://github.com/weng5040/Pudding/releases/tag/v0.0.6+test.1
[0.0.6]: https://github.com/weng5040/Pudding/releases/tag/v0.0.6
[0.0.6-beta.2]: https://github.com/weng5040/Pudding/releases/tag/v0.0.6-beta.2
[0.0.6-beta.1]: https://github.com/weng5040/Pudding/releases/tag/v0.0.6-beta.1
[0.0.5-beta.1]: https://github.com/weng5040/Pudding/releases/tag/v0.0.5-beta.1
[0.0.4]: https://github.com/weng5040/Pudding/releases/tag/v0.0.4
[0.0.3]: https://github.com/weng5040/Pudding/releases/tag/v0.0.3
[0.0.2]: https://github.com/weng5040/Pudding/releases/tag/v0.0.2
[0.0.1]: https://github.com/weng5040/Pudding/releases/tag/v0.0.1
