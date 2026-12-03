# Pudding × KeyCat 差异台账

这份台账记录 Pudding 相对上游 KeyCat 的主动修改、精简和新增。目标不是记录每个提交，而是让 KeyCat 发新版本时，能快速判断：哪些功能已经移植、哪些是 Pudding 自己的改动、哪些被有意删掉。

## 1. 当前对照基线

| 项目 | 值 |
|---|---|
| 上游基线 | KeyCat `v1.3.2`（从发布包恢复的源码，放在仓库外，例如 `C:\Users\admin\Desktop\KeyCat-源码恢复`） |
| 上次核对日期 | 2026-11-30 |
| Pudding 版本 | `v0.0.7-beta.2` |
| 对照方式 | `tools/fork-sync/compare.mjs` 按文件做哈希对比，生成 `docs/fork-reports/keycat-vX.Y.Z.md` |

上游 `ElloboDK/KeyCat` 公开仓库目前只保留站点文件，不提供完整应用源码。新版本源码需要从官方发布包恢复，或使用你本地保留的恢复目录；恢复目录只作对照，不进入 Pudding 构建。

`docs/fork-reports/keycat-v1.3.2-web.json` 是 **`web-readable/` 子目录**（18 个文件）的快照，`root` 字段写的就是 `web-readable`。所以对照时要拿它比 `web-readable`，不要比整个恢复目录，否则会多出一堆 `src-tauri/` 的「新增文件」。

## 2. 标记规范

- 每个稳定的差异点分配一个 `Fxxx` 编号，编号一旦分配就不再复用。
- 代码中的本地修改，尽量在改动处附近加标记：

```rust
// PUDDING-FORK[F005] 固定 555px 宽、仅高度可调；关闭只隐藏，避免重开时重复创建 WebView2。
```

```html
<!-- PUDDING-FORK[F006] 原版 KeyCat 的赞赏码已移除，改为项目主页链接。 -->
```

```yaml
# PUDDING-FORK[F001] 仅构建/发布 Windows 单文件版。
```

- 删除的功能没有代码位置可标记，只在第 3 节台账登记；如果上游以后重新加入同名功能，先查台账再决定是否移植。
- 标记说明「这里和上游不同」以及为什么不同，不替代正常代码注释。
- 新增、修改、删除功能时，同时更新本台账，并在 PR 描述里写对应的 `Fxxx`。

## 3. 差异台账

| ID | 类型 | 功能 / 差异 | 上游来源 | Pudding 位置 | 状态 | 说明 |
|---|---|---|---|---|---|---|
| F001 | 精简 | 只构建、发布 Windows 单文件版；macOS / Linux 仅保留源码接口 | KeyCat `v1.3.2` 三平台发布 | `.github/workflows/build.yml`、`README.md`、`CONTRIBUTING.md` | 生效中 | Pudding 的产品和发布范围；mac/linux 不进入 CI、不发布 |
| F002 | 改造 | 单文件绿色版 + 批处理自替换更新 | KeyCat 使用 NSIS 安装包 + `tauri-plugin-updater` | `win/src/main.rs`、`win/tauri.conf.json` | 生效中 | 没有安装器，Pudding 下载新 exe 后退出，由 `apply-update.cmd` 替换自身并重启 |
| F003 | 改造 | 品牌、应用标识、仓库链接改为 Pudding / weng5040 | KeyCat `v1.3.2` | `win/tauri.conf.json`、`web/*`、`site/*`、`README.md` | 生效中 | `com.weng5040.pudding`、`%APPDATA%\com.weng5040.pudding\`、页面标题与文案 |
| F004 | 新增 | beta 集成分支 + main 稳定分支 + `Main PR Guard` | Pudding 本地流程 | `.github/workflows/build.yml`、`.github/workflows/main-pr-guard.yml`、`CONTRIBUTING.md`、`docs/PROJECT_MANAGEMENT.md` | 生效中 | 功能/修复先合 `beta`，beta 测试通过后再走 `beta -> main` 发布 |
| F005 | 修复 / 改造 | 设置窗口固定 555px 宽、仅高度可调；关闭只隐藏 | KeyCat 默认 555×1111（逻辑像素） | `win/src/main.rs` 的 `open_settings`、`hide_on_close` | 生效中 | 125% DPI 下 555 逻辑像素会变成约 694px，改用 `PhysicalSize` 固定物理像素；重开复用同一个 WebView2 |
| F006 | 精简 | 投喂罐罐功能整体移除（页面、菜单、状态字段一并删除） | KeyCat `v1.3.2` 的 `feed.html` | `web/feed.html`（已删除）、`win/src/main.rs` | 已移除 | 不接支付、不保留入口 |
| F007 | 待处理 | 下载页仍是三平台旧文案，Windows 链接写成 `Pudding-Windows-Setup.exe`，实际资产是 `Pudding.exe` | Pudding 自身 `v0.0.5-beta.1` | `site/index.html` | 待处理 | 后续把下载页收敛为 Windows 单平台，并修正资产名 |
| F008 | 新增 | 项目管理手册、发布检查清单、PR 模板 | Pudding 本地流程 | `docs/PROJECT_MANAGEMENT.md`、`docs/RELEASE_CHECKLIST.md`、`.github/pull_request_template.md` | 生效中 | 单人维护的轻量流程 |
| F009 | 新增 | Fork 差异台账与上游对比工具 | Pudding 本地流程 | `docs/FORK_NOTES.md`、`docs/UPSTREAM_SYNC.md`、`tools/fork-sync/compare.mjs` | 生效中 | 每次 KeyCat 发新版后按本文档第 4 节流程核对 |
| F010 | 精简 | 删除第二只猫、番茄钟、投喂罐罐、桌上杯子及全部开关 | KeyCat `v1.3.2` | `win/src/main.rs`、`web/settings.html`、`web/tuning.js`、`web/behavior.js`、`web/keyboard.js`、`web/stats.html` | 生效中 | 功能与入口全部移除；键盘主题中的 `cup` 颜色键是合法配色字段，保留 |
| F011 | 修复 / 改造 | 自定义窗口固定 555px 宽、仅高度可调，默认 555×1111 | KeyCat 默认 960×720 | `win/src/main.rs` 的 `open_custom` | 生效中 | 与设置窗口一致，使用 `PhysicalSize` 锁定宽度；重开复用同一个 WebView2 |
| F012 | 改造 | Beta / Pre-release 版本停用自动更新与后台定时检查，仅提示手动下载测试版 | KeyCat 所有版本共用稳定版 updater | `win/src/main.rs` 的 `is_prerelease` / `request_update_check` / `open_releases`、`web/settings.html` | 生效中 | `releases/latest` 指向稳定通道，beta 只能从 Releases 页面手动替换 |
| F013 | 修复 | 多键按住时松开最新键，爪子直接短移到该爪仍按住的上一键，不再先收爪再伸出 | KeyCat issue #43 的 v1.2.0 修复仍保留 0.1s 抬爪延迟 | `web/behavior.js` 的 `keyup` 回退分支、`web/keyboard.js` 的 `releaseAll` | 生效中 | 若上一键已按住超过 0.1s，立即接管当前 `paw.key`，保留短移动动画；快速连击仍走原有 0.1s 防抖 |
| F014 | 修复 | 多字符键帽提示按实际文字宽度生成画布，并在屏幕左右边缘自动内收 | KeyCat `v1.3.2` 固定 256px 多字符画布且不做边缘钳制 | `web/core.js` 的 `K.labelTexture`、`web/behavior.js` 的键帽提示更新循环 | 生效中 | 解决 Esc / 右侧键提示过宽、靠边被截断的问题；单字符键保持原尺寸 |
| F015 | 新增 | 悬停淡出：指针在猫身上时按帧平滑降低整个画布透明度，移开平滑恢复；可设置悬停透明度和淡出时长 | Pudding 本地需求 issue #17 | `win/src/main.rs` 的 `Settings` / `options` / `settings_values`、`web/settings.html`、`web/cat.js`、`web/behavior.js` | 生效中 | 默认关闭；使用 `hoverFade` / `hoverOpacity` / `fadeMs` 三个设置键；悬停透明度是相对基础透明度的比例（0–100%），关闭开关时两个子项隐藏 |
| F016 | 新增 | 鼠标穿透下按住 Alt 达到设定时长后临时接管点击，松开立即恢复；拖动中松开不打断本次拖拽 | Pudding 本地需求 issue #18 | `win/src/main.rs` 的 `Settings` / `Host` / `on_input` / `update_alt_bypass` / `update_click_targets` / `build_menu`、`web/settings.html` | 生效中 | 设置键 `altBypass`（默认关闭）、`altHoldMs`（默认 3000ms）；Alt+F4 / Alt+Tab 等组合键不触发，丢失 key-up 时 500ms 兜底恢复 |
| F017 | 改造 | Alt 接管成功时用现有手绘对话气泡提示；接管期间强制显示基础不透明度，避免与悬停淡出叠加变淡 | Pudding 本地需求 m07310；交互参考 qianyiai/KuroCat 的 Alt 临时接管 | `win/src/main.rs` 的 `options` / `update_alt_bypass` / `on_input` / `release_lost_keys`、`web/cat.js` 的 `buildSpine`（导出为 `setHoverOptions`）/ `place`（导出为 `setHover`）、`web/behavior.js` 的 `options` | 生效中 | `altActive` 由宿主随 `cat.options` 下发；`Alt 接管中，可拖动` 气泡复用 `K.bubbleTexture`；松开 Alt 后若鼠标仍在猫身上，按原 `hoverFade` 逻辑恢复 |
| F018 | 新增 | 键盘布局切换：内置 64 / 87 / 96 / 108 四种配列，外壳、键帽造型和配色保持现有 Pudding 外观，键距按布局自适应 | Pudding 本地需求（参考 qianyiai/KuroCat 的键盘类型切换） | `web/keyboardLayouts.js`、`web/keyboard.js`、`web/behavior.js`、`web/settings.html`、`win/src/main.rs`、`mac/App.swift`、`mac/AppMenu.swift`、`linux/src/main.js` | 生效中 | 设置键 `keyboardLayout`，默认 `64`；固定 2.41×0.91×0.12 外壳，按 `unit` 自动缩放键距；三端菜单与设置页同名 |
| F019 | 新增 | `mouseCat` 开关关闭后猫不再抓鼠标、鼠标道具收起、外壳停止投递鼠标移动；键盘可用 `boardShift` 居中到两只前脚之间 | Pudding 本地需求 issue #19 | `win/src/main.rs` 的 `Settings` / `options` / `pump` / `on_button` / `build_menu`、`web/keyboard.js`、`web/behavior.js`、`web/settings.html`、`mac/App.swift`、`mac/AppMenu.swift`、`linux/src/main.js` | 生效中 | `mouseCat` 默认 true；`boardShift` 默认 `"auto"`，数字为相对两脚中点的世界单位偏移；键盘整体平移后键帽、`surfaceAt`、`keyTop` 沿用 group 坐标 |
| F020 | 新增 | 猫咪白边与键盘白边宽度可调：`outline` 0–2、`boardOutline` 0–3，0 = 完全不绘制描边壳 | Pudding 本地需求 issue #23 | `web/cat.js`、`web/keyboard.js`、`web/behavior.js`、`web/settings.html`、`win/src/main.rs`、`mac/App.swift`、`linux/src/main.js`、`win/src/store.rs` | 生效中 | `outline` 默认 1（100%），`boardOutline` 默认 1（100%）；0 时隐藏全部描边壳，避免只调透明留下灰边；设置页以百分比滑杆呈现 |
| F021 | 新增 | 手臂/爪子灰边独立于猫咪白边：`armOutline` 0–2，0 = 完全不绘制手臂与前爪灰色描边 | Pudding 本地需求 m08701 | `web/cat.js`、`web/settings.html`、`win/src/main.rs`、`win/src/store.rs`、`mac/App.swift`、`linux/src/main.js` | 生效中 | 猫咪白边仍控制身体/头部/耳朵/尾巴的白色描边；手臂与前爪的灰色 rim 单独受 `armOutline` 控制 |
| F022 | 改造 | 猫咪固定在画布水平中轴，镜头以小猫身体中轴为基准，尾巴不参与居中计算 | Pudding 本地需求 m09013 | `web/cat.js`、`web/core.js`、`web/keyboard.js` | 生效中 | `K.cat.home.x = 0`；镜头目标 x = 0.18；键盘初始位置与 `setBoardShift` 的 fallback 同步为 0 |
| F023 | 新增 | 鼠标固定活动区域：`mouseCat=true` 时鼠标在键盘左侧固定矩形内移动，鼠标区域与键盘之间保留间距；“鼠标区域 + 间距 + 键盘”整体中轴对齐猫咪 | Pudding 本地需求 m09013 | `web/keyboard.js`、`web/behavior.js`、`web/settings.html` | 生效中 | `mouseCat=false` 时只保留键盘并单独居中；鼠标区域宽度 0.56、间距 0.08，鼠标偏移在 bounds 内裁切 |
| F024 | 改造 | WebView2 启动参数增加后台网络/同步/扩展/着色器缓存精简和 V8 堆上限 **128 MB** | Pudding 本地轻量化需求 m09491；参考 qianyiai/KuroCat；上限值经二分修正 m14349 | `win/src/main.rs` 的 `V8_HEAP_MB`、`BACKGROUND_TRIMS`、`browser_args` | 生效中（v0.0.7-beta.7 起） | 所有 WebView2 共用同一组参数，避免第二个窗口 `0x8007139F`；**堆上限原为 48 MB，低于页面实际 live set（约 45 MB total / 20 MB used），V8 反复触发 major GC，渲染进程 CPU 从约 30% 跳到 250–390%，帧率与 drawcall 不变。二分实测 48 MB 与 64 MB 必现、96 MB 与 128 MB 不出现，故取 128 MB**；可用 `PUDDING_HEAP_MB` 覆盖 |
| F025 | 改造 | 创建 WebView2 后调用 `ICoreWebView2_19::SetMemoryUsageTargetLevel(LOW)` | Pudding 本地轻量化需求 m09491；参考 qianyiai/KuroCat | `win/src/main.rs` 的 `apply_low_memory` / 各窗口创建点、`win/Cargo.toml` | 生效中（v0.0.7-beta.7 起） | 旧 WebView2 运行时无 `ICoreWebView2_19` 时静默跳过；单项二分跑 14 分钟无 CPU 阶跃，不是元凶 |
| F026 | 改造 | WebGL 渲染器关闭 stencil、使用低功耗 GPU 偏好，像素比上限从 2.0 降到 1.5 | Pudding 本地轻量化需求 m09491；参考 qianyiai/KuroCat | `web/core.js` | 生效中（v0.0.7-beta.7 起） | 降低 GPU/渲染缓冲和 DPR 放大后的显存占用；单项二分跑 13.5 分钟无 CPU 阶跃，不是元凶；宿主通过 `window.__PUDDING_RENDERER` 下发开关，设 `PUDDING_RENDERER=plain` 可退回上游默认做 A/B |
| F027 | 改造 | 工作集 trim：前端深睡时调 `trim_idle_memory`，宿主另有 `start_idle_trim` 每 30 秒主动 trim 一次 | Pudding 本地低功耗需求 m09621；参考 qianyiai/KuroCat 的 `win_trim_process_tree_working_set` / `onDeepSleep` | `web/behavior.js`、`win/src/main.rs`、`win/Cargo.toml` | 生效中（v0.0.7-beta.7 起） | 定时器间隔由 F033 接管（空闲 60 fps / 深睡 40 fps），本条的 55/85 ms 是历史值；**原实现只在深睡分支调用，基线帧率永远 rAF 时永不触发，故补 `start_idle_trim` 宿主驱动**；`trim_process_tree_working_set` 内部 30 秒节流；单项二分跑 12.5 分钟无 CPU 阶跃，不是元凶 |
| F028 | 新增 | 本地诊断日志 M1：`off` / `standard` / `diagnostic` 三档，按会话写 `manifest.json` 与分类 JSONL，后台有界队列、批量 flush、4 MB 轮换 | Pudding 本地诊断需求 m10099 | `win/src/logging.rs`、`win/src/main.rs`、`docs/LOGGING_DESIGN.md`、`CHANGELOG.md` | 生效中 | 默认 `off`；旧 `log.txt`/`status.txt` 保留；M2–M4 继续补 perf/web/UI |
| F029 | 新增 | 本地诊断日志 M2：按 Job Object 枚举 WebView2 子进程，定时采样 PID/角色/Working Set/Private Bytes/CPU/句柄，并记录 `trim_idle_memory` 的回收数量 | Pudding 本地诊断需求 m10099 | `win/src/perf.rs`、`win/src/main.rs`、`win/src/logging.rs`、`CHANGELOG.md` | 生效中 | 标准模式 30 秒一次，诊断模式 5 秒一次；采样线程只向有界日志队列投递，不阻塞 UI |
| F030 | 新增 | 本地诊断日志 M3：前端错误、未处理 Promise、console.error、WebGL context lost、long task、可见性与帧/睡眠/调度指标批量上报 `web.jsonl` / `crash.jsonl` / `perf.jsonl` | Pudding 本地诊断需求 m10099 | `web/logging.js`、`web/behavior.js`、`win/src/logging.rs`、四个 HTML | 生效中 | 前端队列上限 32/2 秒批量发送；日志关闭时后端直接丢弃，不改变页面行为 |
| F031 | 新增 | 本地诊断日志 M4：设置页系统页新增诊断日志卡，支持 `off` / `standard` / `diagnostic` 模式写入、状态显示、打开日志目录和导出 `export.zip` | Pudding 本地诊断需求 m10099 | `web/settings.html`、`win/src/logging.rs`、`win/src/main.rs`、`docs/LOGGING_DESIGN.md`、`CHANGELOG.md` | 生效中 | 模式切换下次启动生效；诊断模式 10 分钟自动停止待后续实现 |
| F032 | 修复 | 睡眠动画（躺下、Z 气泡）不再通过 `busyUntil` 阻止深睡调度；`asleep && sleep > 0.96` 且无场景/录制时直接进入 `setTimeout/deepSleep` 并触发工作集回收 | Pudding 日志实测 m10711 | `web/behavior.js` 的 `loop` 调度分支 | 已回退（v0.0.7-beta.6） | 原逻辑每帧续期 `busyUntil`，导致永远保持 rAF；真实输入会清除 `asleep`，场景和 GIF 录制仍强制 rAF |
| F033 | 新增 | 分档帧率策略：真实输入 1.5 秒内跟随显示器刷新率不设上限，空闲固定 60 fps，深睡固定 40 fps；定时器用自校正 deadline，单帧超时不会把平均帧率拉低 | Pudding 观感反馈 m11099 | `web/behavior.js` 的 `loop` 调度分支 | 已回退（v0.0.7-beta.6） | 判定依据从 `busyUntil` 改为 `lastInput`，否则空闲小动作会持续续期 `busyUntil`，144Hz 屏上空闲会跑满 144 fps；GIF 录制仍走 rAF。`loop()` 里的局部变量名为 `deepSleep`，与 `frame_summary.busy`（表示「走 rAF」）语义相反，勿混用 |
| F034 | 改造 | 把 `web/` 的混淆标识符整体还原为可读命名并补中文注释，行为保持不变 | Pudding 本地可维护性需求 m11500（PR #56） | `web/*.js` 12 个文件、`docs/FORK_NOTES.md` | 生效中 | 命名锚点是闭源前最后一个开源快照 `a9774b4`（`bec5de6c40`）；导出名与内部函数名存在历史错位（如内部 `capOutside` 导出为 `setYawn`），不要「顺手修正」；`tools/fork-sync/compare.mjs` 的 `web-readable` 快照不受影响，因为它记录的是上游而非 Pudding |
| F035 | 新增 | 诊断上报补渲染后端与窗口状态：`frame_summary` 增加 `gpu`（`UNMASKED_VENDOR_WEBGL` / `UNMASKED_RENDERER_WEBGL`、上下文丢失次数与状态、上下文属性）、`visibility`（`visibilityState` / `hidden` / `hasFocus`）、`viewport`（绘制缓冲尺寸、CSS 尺寸、DPR、`getPixelRatio()`），并把 `busy` 的同义字段补为 `rafLoop` | Pudding 日志实测 m12678：渲染进程 CPU 在启动约 11 分钟后从 ~25% 阶跃到 250–350%，同期 GPU 进程 CPU 归零、drawcall 与三角形不变，需区分「GPU 降级」与「窗口不可见」 | `web/core.js`（`K.gpu`）、`web/behavior.js`（`frame_summary`） | 生效中 | 适配器名在降级后可能变化，因此不缓存，每次上报重新读；`K` 是 `core.js` 顶层的 `const` 词法绑定，`window.K` 为 `undefined`，调试时直接写 `K` 而不是 `window.K`；`webglcontextlost` 只累加计数，不改变渲染行为 |

| F036 | 新增 | 面板每分钟采一次渲染探针：DevTools `Performance.getMetrics`（`ScriptDuration` / `TaskDuration` / `LayoutDuration` / `RecalcStyleDuration` / `ProcessTime` / `ThreadTime` / `JSHeapUsedSize` 等 36 项）、`Runtime.getHeapUsage`、`Memory.getDOMCounters`，写入 `perf.jsonl` 的 `renderer_probe` 事件；同时 `frame_summary` 增加 `workMs.update/hover/render` 三段每帧耗时。另尝试过一次 `SystemInfo.getInfo`，失败时记 `system_info_unavailable` 一条 | Pudding 日志实测 m12837：渲染进程 CPU 在启动约 10 分钟后涨 9 倍，而帧率、drawcall、三角形数全程不变，需要区分「JS 变贵」还是「合成/光栅线程变贵」 | `win/src/main.rs`（`cdp_call`、`metrics_to_map`、`renderer_probe`、`start_renderer_probes`）、`web/behavior.js`（`stat.work`、`workMs`） | 生效中 | `SystemInfo.getInfo` 是**浏览器级** DevTools 域，WebView2 只暴露页面 target，实测返回 `参数错误 (0x80070057)`，故不作为数据来源；`Performance.getMetrics` 必须先 `Performance.enable`，否则返回空数组；WebView2 回传的是 result 对象本身而非 `{id,result}` 信封，两种形状都兼容；首次采样延迟 10 秒，之后每 60 秒一次，累计值原样记录、由读日志方算差分 |
| F037 | 新增 | 「GPU 合成掉到 CPU」全套观测点：① 浏览器参数追加 `--disable-features=...CalculateNativeWinOcclusion`、`--disable-backgrounding-occluded-windows`、`--disable-renderer-backgrounding`、`--disable-background-timer-throttling`（这些已在 v0.0.7-beta.6 回退），并可选追加 Chromium 自身日志 `--enable-logging=file --v=1 --log-file=<session>/chrome.log`（**默认关闭**，需设 `PUDDING_CHROME_LOG=1`；`=file` 对 Chrome 够用但对 WebView2 不够，`msedgewebview2.exe` 见到任何形式的 `--enable-logging` 都会 `AllocConsole` 弹黑框）；② `perf.jsonl` 的每个进程新增 `threadCount`（Toolhelp32 遍历）；③ `window.jsonl` 每 30 秒一条 `window_probe`（`visible` / `minimized` / `focused` / `rect` / `winVisible` / `iconic` / `winRect` / `dwmCloaked`）；④ `renderer_probe` 增加 `Page.getLayoutMetrics`；⑤ `frame_summary` 的 `renderer` 增加 `frame` / `geometries` / `textures` / `programs`，并新增 `jsMem`；⑥ `web.jsonl` 记录 `focus` / `blur` / `pageshow` / `pagehide` / `resize` 时间线；⑦ 启动时记一条 `browser_args` 记录本次实际参数；⑧ 用 `ICoreWebView2::BrowserProcessId` 记住浏览器进程号，`perf.rs` 用 Toolhelp 快照按父子关系补全进程树（提权启动时 WebView2 的父进程会变成 `explorer.exe`，Job Object 里只剩主进程） | Pudding 日志实测 m13336：beta.5 两个会话都在启动 10–15 分钟后出现渲染进程 CPU 阶跃，`ProcessTime − ThreadTime` 从 2.7% 涨到 86.6%，与 `--disable-gpu-compositing` 对照组的特征重合、与 `--disable-gpu` 全软件组不符，怀疑 Windows 遮挡计算误判导致合成器退回软件 | `win/src/main.rs`（`BROWSER_FEATURE_SWITCHES`、`browser_args`、`window_probe`、`start_window_probes`）、`win/src/perf.rs`（`thread_counts`）、`win/src/logging.rs`（`session_dir`）、`web/behavior.js`、`web/logging.js` | 生效中 | 浏览器参数必须同一次启动内所有 webview 完全一致，否则 Windows 会以 `0x8007139F` 拒绝后续窗口；可用环境变量 `PUDDING_BROWSER_EXTRA` 免重编译追加参数做 A/B；`chrome.log` 默认不生成，需 `PUDDING_CHROME_LOG=1` 才开启（避免 WebView2 弹黑框） |
| F038 | 新增 | ① 主循环加帧率节流：rAF 回调按「计划时间 + 2 ms 容差」判定，多余的帧直接 return，不推进物理、不渲染、不计入帧统计（上限值本身已由 F039 改为 vsync 整数倍）；② `labelCache` 改成有上限的 LRU（64 条），淘汰时 `tex.dispose()` 释放 GPU 纹理，深睡时收缩到 32 条 | 对照 KuroCat：它用 `--max-old-space-size=40` 仍能保持低 CPU，靠的是 60 fps 硬封顶 + 完整纹理回收链；Pudding 的 `renderer.info.memory.textures` 实测从 0 单调涨到 49，而 `web/core.js` 的 `labelCache` 是无界 Map，键里含动态气泡文本与键帽名 | `web/behavior.js`（`loop`）、`web/core.js`（`labelCache`、`cacheTouch`、`cachePut`、`K.trimLabelCache`） | 生效中（帧率部分已被 F039 取代） | 帧率判定不能用「距上次渲染不足 1/60 就跳过」——60 Hz 屏上时间戳抖动会连续跳两帧、掉到 30 fps，必须用 deadline + 容差；LRU 淘汰只 dispose 超过 5 秒未访问的条目，正在显示的纹理每帧查表会被 touch 到队尾 |
| F039 | 新增 | 单一帧率档位 + 自动 vsync 对齐：用原始 rAF 间隔的 30 样本中位数估计刷新率，每秒重算一次倍数 `stride = max(1, floor(刷新率 / MIN_FPS))`（`MIN_FPS = 60`），目标帧间隔 = 刷新周期 × stride，按 deadline + 2 ms 容差节流；`frame_summary` 增加 `vsync`（`hz` / `stride` / `targetFps`）。实测 144 Hz 屏 → `hz 144.9`、`stride 2`、`targetFps 72.5`，实测 fps 69.95–72.05、`frameP95Ms` 14.0（固定 60 fps 时是 23.4） | 用户要求「只保留一个帧率档位，但最低不低于 60 fps」。固定 60 fps 在 144/240 Hz 上不是 vsync 整数倍，约三分之一的帧被推到下一格，p95 从 16.7 ms 恶化到 23.4 ms | `web/behavior.js`（`MIN_FPS` / `vsyncInterval` / `frameInterval` / `vsyncStride` / `vsyncSamples` / `loop`） | 生效中 | 倍数必须向下取整（`floor`）而不是四舍五入，否则 165 Hz 会算出 3 倍（55 fps）跌破下限；`stride` 变化时要把 `nextFrameAt` 重置为当前时刻，否则旧 deadline 会把下一帧推迟一整格；rAF 采样只收 2.5–25 ms 的间隔，避开卡顿与计时器抖动；被跳过的回调仍要更新 `lastRafAt`，否则采样会把「跳过的帧」算成一次长间隔 |
| F040 | 修改 | 日志模式由版本自动决定，移除手动切换：新增 `logging::mode_for_version(version)`，预发布（版本号含 `-`）→ `diagnostic`，正式版 → `minimal`；`logging::init` 改为调用它，删除 `config_mode` / `set_config_mode` / `log_config.json` / `PUDDING_LOG_MODE` 整条配置链；`status()` 去掉 `configured`、新增 `auto`；设置页「诊断日志」卡从三档分段控件改为只读显示（`诊断（测试版）` / `精简（正式版）`），精简档「打开日志目录」「导出当前会话」置灰 | 用户要求「和检查更新一样，按版本自动设置日志模式：正式版关闭、测试版诊断；设置里不能改，只显示当前模式」。手动开关会让正式版被误开日志，而且配置存在磁盘上会与「版本决定」这一唯一事实来源冲突 | `win/src/logging.rs`（`mode_for_version`、`init`、`status`）、`win/src/main.rs`（`is_prerelease` 改为 `pub(crate)`、删除三个 `log*` action）、`web/settings.html`（诊断日志卡） | 生效中 | 判据必须与检查更新共用同一个 `is_prerelease`，否则两处规则会漂移；`0.0.6+test.1` 这类 build metadata 不含 `-`，按正式版处理（`minimal`），符合它走 stable 更新通道的定位；`Off` 改名为 `Minimal` 是因为「关闭」会让人以为完全不写日志，而 `log.txt` 一直在记录；`standard` 档位保留但标 `#[allow(dead_code)]`，改 `mode_for_version` 一行即可重新启用 |
| F041 | 修改 | 「戳你一下」小剧场里尾巴拍完空格键后键帽一直压着不放：`tailPat` 把 `down` 置 true 后从不复位，`updateTailTap` 的 `pressing` 因此恒为 true，`tailTap.key` 永远进不到清空分支。新增 `tailTap.physical` 区分「真实按键」与「小剧场尾巴自己敲」，`updateNudge` 调 `tailPat(..., false)` 后当场 `tailTap.down = false`；`updateTailTap` 再加一条只对非真实按键生效的 2 秒兜底 | KeyCat `v1.4.0` 修复项「猫有时用尾巴拍了空格之后一直压着不放」（`web-readable/js/behavior.js` 在 `tailPat` 调用后紧接 `tailTap.down = false`） | `web/behavior.js`（`tailTap.physical`、`tailPat(k, t, physical)`、`updateNudge`、`updateTailTap` 兜底、`reset()`） | 生效中 | 兜底不能对真实按键生效：用户按住空格超过 2 秒是正常操作，若一并强制放开会导致键帽中途弹起，之后系统自动重复又会反复触发 `tailPat` |
| F042 | 修改 | 摸头呼噜时左爪被鼠标拽走、只有右爪踩奶：`mousing(t)` 只判 `mouseDown` 与 `lastMouse`，抚摸时手在猫身上移动会不停刷新 `lastMouse`，左爪在 `pawPose` 被 `if (name === 'L' && mousing(t)) return null;` 提前踢出，走不到下面的呼噜踩奶分支。`mousing` 增加 `!S.petting` | KeyCat `v1.4.0` 改进项「摸头呼噜时两只爪子一起踩奶」（`web-readable/js/behavior.js` 的 `_0x12b326` 为 `role !== "keys" && !petting && (...)`，1.3.2 无 `!petting`） | `web/behavior.js`（`mousing`） | 生效中 | 只在 `mousing` 一处加即可覆盖三个调用点（`pawPose` 1063、`updatePaw` 1105、`updatePaw` 1153）；`S.petting` 由宿主 `pet(on)` 事件直接置位/复位，松开鼠标即恢复「猫抓鼠标」 |
| F043 | 修改 | 咖啡杯把手与杯身接缝处露出一条奶白细缝：把手是独立的一段 `TorusGeometry`，和杯身不共享几何，两层描边壳（`ink` / `rim`）在交界处各自往外扩，奶白壳（管径 `0.042`）从缝里透出来。修法照搬上游 1.4.0 的三步——`inkMat` / `rimMat` 关 `depthWrite`；用 `MeshBasicMaterial({ side: BackSide, colorWrite: false })` 给杯身奶白壳与把手奶白壳各复制一份深度预写网格（`renderOrder = 1`）；预写网格跟着 `cup.traverse` 一起吃 `ORDER_OFFSET`。另加一处上游没有的处理：`setOpacity(v)` 在 `v < 1` 时把预写材质的 `depthWrite` 关掉、`v <= 0.01` 时连同网格一起隐藏，否则这只半透明的杯子仍会把身后的猫和键盘裁掉 | KeyCat `v1.4.0` 修复项「咖啡杯把手和杯身的接缝处不再露出一条奶白色细缝」（`web-readable/js/keyboard.js:542-555`） | `web/keyboard.js`（`inkMat.depthWrite`、`rimMat.depthWrite`、`depthOnlyMat`、`depthShells`、`cup.add(...)`、`cup.userData.depthMat` / `depthShells`、`cup.setOpacity`） | 生效中 | `K.back` / `K.flat` 每次调用都 `new` 一个材质，`inkMat` / `rimMat` 是杯子私有的，就地改 `depthWrite` 不会影响猫身上的白边；预写网格必须在 `cup.traverse` 之前 `add`，否则 `renderOrder = 1` 会被落在实心杯身之后；`hitMeshes` 仍用 `cup.children[4]`，新增的两个网格加在末尾，下标不变 |
| F044 | 修改 | 猫窗口收到外部 `WM_CLOSE` 时被真的销毁：`create_panel` 没注册 `CloseRequested`，Tauri 默认关掉窗口，进程又因 `RunEvent::ExitRequested { code: None }` 被 `prevent_exit` 拦住不退出，于是猫从桌面彻底消失、只剩一个没有窗口的后台进程，只能重启。改为在 `create_panel` 里 `api.prevent_close()` 并记一条日志，窗口保持原样 | KeyCat `v1.4.0` 修复项「猫窗口不再被别的程序关掉（win）」（`src-tauri/src/main.rs:63-70` 对 `panel`/`panel2` 调 `prevent_close`）；上游 1.3.2 已有同样两行，属 Pudding 合并时漏掉的宿主层逻辑 | `win/src/main.rs`（`create_panel`） | 生效中 | 上游 `prevent_close` 后还 `hide()`，但 Pudding 的猫窗口就是整个界面，藏起来等于消失，所以这里不隐藏；`app.exit(0)` 走 `RunEvent::Exit` 不受影响，托盘「退出」仍可用；`hide_on_close` 仍只服务于设置/自定义/今日小结三个辅助窗口 |
| F045 | 修改 | 清掉第二只猫功能在 Windows 侧留下的死代码：`web/behavior.js` 删掉 `swatFriend()` 整个函数、`friendNear` 判定、空闲小动作里的「拍小伙伴 / 冲它眨眼」分支、视线目标里的 `S.friend` 分支，以及 `startScene` 时长表与注释里的 `swat`；`web/life.js` 把「第二只猫会调用 `setPersist(false)`」的注释改成中性的接口说明；`win/src/main.rs` 的 `default_origin` 删掉「非 `panel` 就摆到主猫左侧」的分支并把 `label` 参数一并去掉 | 用户按 issue #79 要求核对 KeyCat `v1.4.0` 的「打开第二只猫后卡死（win）」修复项。Pudding 在 `v0.0.7` 已整体删除第二只猫功能，但 `S` 里从来没有 `friend` 字段、`window.cat` 也不再导出 `friend` / `friendEvent`，所以这几处分支恒为假，是永远进不去的死代码 | `web/behavior.js`（`swatFriend`、`friendNear`、空闲小动作分支、视线分支、`startScene`）、`web/life.js`（`persist` 注释）、`win/src/main.rs`（`default_origin` 及其两个调用点） | 生效中 | `linux/src/main.js` 与 `mac/*.swift` 里的第二只猫实现**保留不动**——按 F001「三端接口保持可适配」，它们是未来 Linux/macOS 适配的源码接口，且 CI 不构建这两端；`setPersist` 本身保留为接口，只是注释不再提第二只猫；删 `default_origin` 的 `label` 参数后两个调用点同步改，`saved_origin` 仍按 label 存窗口位置 |
| F046 | 新增 | 全局显示/隐藏快捷键：新增 `win/src/hotkey.rs`（`normalize` 把 Control/Alt/Shift/Super + 一个主键整理成插件认识的顺序，`key_ok` 只放行 KeyA-Z / Digit0-9 / F1-F12，`apply` 先 `unregister_all()` 再注册），`Settings` 增加 `hotkey`（默认 false）与 `hotkey_combo`（默认 `Control+Alt+KeyK`），设置页「桌面」页新增「快捷键」卡：开关 + 点一下录制新组合的按钮（`keydown` 里只收合法主键，Esc 取消），注册失败原因通过 `host_state.hotkeyFailed` 回显；托盘菜单的 `visibility` 分支抽成 `toggle_visible(app)` 供快捷键与菜单共用 | 用户按 issue #74 要求「在任何程序里按一个组合键把猫藏起来/叫回来，默认 `Control+Alt+KeyK`，默认关闭，设置页可改」。KeyCat `v1.4.0` 的 `src-tauri/src/hotkey.rs` 是同一套组合键语法与注册流程 | `win/src/hotkey.rs`（新增）、`win/Cargo.toml`（`tauri-plugin-global-shortcut = "2"`）、`win/src/main.rs`（`mod hotkey`、`Settings.hotkey` / `hotkey_combo`、`settings()`、`settings_values()`、`host_state.hotkeyFailed`、`toggle_visible`、`on_settings_message`、`setup`、Builder 插件）、`web/settings.html`（快捷键卡） | 生效中 | 默认必须关闭：全局快捷键会抢占系统组合键，用户没主动开就不该注册；改组合键时一定要先 `unregister_all()`，否则旧键继续响应；设置页录制只接受 `event.code`（`KeyA`/`Digit0`/`F1`）而不是 `event.key`，否则中文输入法或大小写会让键名对不上 Rust 侧的 `key_ok`；`Shift` 不算「非 Shift 修饰键」，只按 Shift+字母不注册，避免和输入大写冲突；mac/linux 的 `App.swift` / `main.js` 只保留同名字段与菜单接口，不实现注册 |

## 3.1 渲染进程 CPU 阶跃的二分结论

现象：v0.0.7-beta.1 到 beta.5 的每一个诊断日志会话，都在启动 10–15 分钟后出现渲染进程 CPU 阶跃（约 30% → 250–390% 单核），而 fps、drawcall、三角形数、GPU 适配器全程不变。v0.0.7-beta.6 回退 PR #46 的全部性能优化后，跑满 23–27 分钟无阶跃，确认元凶在这批优化里。

二分方法：把四项优化做成运行期开关 `PUDDING_BISECT`（逗号列表，未设置即基线），一次编译、每次重启换组合，实跑 7–25 分钟看是否出现阶跃。

| 组合 | 会话 | 时长 | 结果 |
|---|---|---|---|
| `F024,F025,F026,F027` | `session-20261201-072124-4628` | 7 分 10 秒 | 阶跃（30% → 244%） |
| `F027` | `session-20261201-073335-29880` | 12.5 分 | 无阶跃 |
| `F024` | `session-20261201-074621-27288` | 8.5 分 | 阶跃（30% → 322%） |
| `F026` | `session-20261201-080000-20472` | 13.5 分 | 无阶跃 |
| `F025` | `session-20261201-081347-31984` | 14.4 分 | 无阶跃 |
| `F025,F026,F027` | `session-20261201-082827-34288` | 15.3 分 | 无阶跃 |
| `F024a`（精简参数，不含堆上限） | `session-20261201-084552-34272` | 15.4 分 | 无阶跃 |
| `F024b`（只有 `--js-flags=--max-old-space-size=48`） | `session-20261201-090132-34296` | 8.8 分 | 阶跃（30% → 285%） |

结论：**元凶是 F024 里的 V8 堆上限 48 MB**，与后台参数精简无关，与 F025/F026/F027 均无关。

机制：页面实际 live set 约 45 MB `total` / 20 MB `used`，48 MB 上限低于这个水位，V8 反复触发 major GC。日志里能直接看到阶跃瞬间堆从 46.1 MB 掉到 39.6 MB、`used` 从 21.5 MB 掉到 11.6 MB，此后 `used` 长期压在 10–11 MB 而渲染进程 CPU 保持在 250–300%。帧率不掉是因为 Chromium 把光栅拆到多条线程并行，属于「静默烧电」而非卡顿。

阈值扫描（`PUDDING_HEAP_MB` 覆盖上限）：

| 上限 | `jsMem.limit` | 时长 | 结果 |
|---|---|---|---|
| 48 MB | 150 MB | 8.8 分 | 阶跃 |
| 64 MB | 160 MB | 7 分 | 阶跃 |
| 96 MB | 192 MB | 15.3 分 | 无阶跃 |
| 128 MB | 352 MB | 15.4 分 | 无阶跃 |
| 256 MB | 352 MB | 25.4 分 | 无阶跃 |

修复：`V8_HEAP_MB` 从 48 改为 **128**，其余三项优化全部保留。终验（四项全开 + 128 MB）跑 25.4 分钟无阶跃，渲染进程 CPU 中位 31.9%、峰值 44.4%，工作集中位 92.5 MB（基线 165 MB，内存收益保留）。

保留全部观测点（F028–F031 / F035 / F036 / F037）。源码里不再有 `PUDDING-BISECT` 开关；`PUDDING_HEAP_MB`（堆上限）与 `PUDDING_RENDERER=plain`（退回上游渲染器）保留为 A/B 用的逃生口。
## 4. 上游功能清单（v1.3.2 基线）

| 功能 | 上游 v1.3.2 | Pudding 当前 | 备注 |
|---|---|---|---|
| 桌面猫动画、键盘跟随、鼠标互动 | 有 | 已移植 | `web/cat.js`、`web/behavior.js` 等 |
| 五页设置窗口（外观 / 桌面 / 习性 / 提醒 / 系统） | 有 | 已移植 | 见 F005 的窗口尺寸差异 |
| 自定义猫 / 自定义键盘，各最多 8 个 | 有 | 已移植 | `custom.html`、`custom.js`、`boards.js` |
| 投喂页 | 有 | 已删除 | 见 F006，页面、菜单和状态字段整体移除 |
| 今日小结、录制 3 秒 GIF | 有 | 已移植 | `stats.html`、`gif.js` |
| 番茄钟、第二只猫 | 有 | 已删除 | 见 F010，相关状态字段、菜单和调参项一并移除 |
| 三平台发布（Windows / macOS / Linux） | 有 | 仅 Windows | 见 F001 |
| NSIS 安装器与安装式自动更新 | 有 | 单文件自替换 | 见 F002 |
| KeyCat 品牌与 `com.ellobok.keycat` 标识 | 有 | 已替换为 Pudding | 见 F003 |

## 5. 维护规则

1. 每次准备和上游对齐前，先读 `docs/UPSTREAM_SYNC.md`，按里面的命令生成版本对比报告。
2. 新功能先登记到本台账「待评估」，不要直接覆盖 Pudding 的本地改动。
3. 决定移植后，在实现处加 `PUDDING-FORK[Fxxx]` 标记，并把状态改为「生效中」。
4. 决定不移植的功能，也保留台账行，状态写「暂不移植」并写清原因，方便下一版本重新评估。
5. 删除或替换上游功能时，先在本台账留一行，再改代码；不要只留下一个没有上下文的 diff。
