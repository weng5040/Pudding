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
| F024 | 改造 | WebView2 启动参数增加后台网络/同步/扩展/着色器缓存精简和 V8 堆上限 48 MB | Pudding 本地轻量化需求 m09491；参考 qianyiai/KuroCat | `win/src/main.rs` 的 `BROWSER_ARGS` | 已回退（v0.0.7-beta.6） | 所有 WebView2 共用同一组参数，避免第二个窗口 `0x8007139F` |
| F025 | 改造 | 创建 WebView2 后调用 `ICoreWebView2_19::SetMemoryUsageTargetLevel(LOW)` | Pudding 本地轻量化需求 m09491；参考 qianyiai/KuroCat | `win/src/main.rs` 的 `apply_low_memory` / 各窗口创建点、`win/Cargo.toml` | 已回退（v0.0.7-beta.6） | 旧 WebView2 运行时无 `ICoreWebView2_19` 时静默跳过 |
| F026 | 改造 | WebGL 渲染器关闭 stencil、使用低功耗 GPU 偏好，像素比上限从 2.0 降到 1.5 | Pudding 本地轻量化需求 m09491；参考 qianyiai/KuroCat | `web/core.js` | 已回退（v0.0.7-beta.6） | 降低 GPU/渲染缓冲和 DPR 放大后的显存占用 |
| F027 | 改造 | 深度睡眠时把渲染循环从 rAF 切换为定时器，并调用 `trim_idle_memory` 回收 WebView2 子进程工作集 | Pudding 本地低功耗需求 m09621；参考 qianyiai/KuroCat 的 `win_trim_process_tree_working_set` / `onDeepSleep` | `web/behavior.js`、`win/src/main.rs`、`win/Cargo.toml` | 已回退（v0.0.7-beta.6） | 具体定时器间隔已由 F033 接管（空闲 60 fps / 深睡 40 fps），本条的 55/85 ms 是历史值；trim 每 30 秒最多一次，避免和渲染抢占 |
| F028 | 新增 | 本地诊断日志 M1：`off` / `standard` / `diagnostic` 三档，按会话写 `manifest.json` 与分类 JSONL，后台有界队列、批量 flush、4 MB 轮换 | Pudding 本地诊断需求 m10099 | `win/src/logging.rs`、`win/src/main.rs`、`docs/LOGGING_DESIGN.md`、`CHANGELOG.md` | 生效中 | 默认 `off`；旧 `log.txt`/`status.txt` 保留；M2–M4 继续补 perf/web/UI |
| F029 | 新增 | 本地诊断日志 M2：按 Job Object 枚举 WebView2 子进程，定时采样 PID/角色/Working Set/Private Bytes/CPU/句柄，并记录 `trim_idle_memory` 的回收数量 | Pudding 本地诊断需求 m10099 | `win/src/perf.rs`、`win/src/main.rs`、`win/src/logging.rs`、`CHANGELOG.md` | 生效中 | 标准模式 30 秒一次，诊断模式 5 秒一次；采样线程只向有界日志队列投递，不阻塞 UI |
| F030 | 新增 | 本地诊断日志 M3：前端错误、未处理 Promise、console.error、WebGL context lost、long task、可见性与帧/睡眠/调度指标批量上报 `web.jsonl` / `crash.jsonl` / `perf.jsonl` | Pudding 本地诊断需求 m10099 | `web/logging.js`、`web/behavior.js`、`win/src/logging.rs`、四个 HTML | 生效中 | 前端队列上限 32/2 秒批量发送；日志关闭时后端直接丢弃，不改变页面行为 |
| F031 | 新增 | 本地诊断日志 M4：设置页系统页新增诊断日志卡，支持 `off` / `standard` / `diagnostic` 模式写入、状态显示、打开日志目录和导出 `export.zip` | Pudding 本地诊断需求 m10099 | `web/settings.html`、`win/src/logging.rs`、`win/src/main.rs`、`docs/LOGGING_DESIGN.md`、`CHANGELOG.md` | 生效中 | 模式切换下次启动生效；诊断模式 10 分钟自动停止待后续实现 |
| F032 | 修复 | 睡眠动画（躺下、Z 气泡）不再通过 `busyUntil` 阻止深睡调度；`asleep && sleep > 0.96` 且无场景/录制时直接进入 `setTimeout/deepSleep` 并触发工作集回收 | Pudding 日志实测 m10711 | `web/behavior.js` 的 `loop` 调度分支 | 已回退（v0.0.7-beta.6） | 原逻辑每帧续期 `busyUntil`，导致永远保持 rAF；真实输入会清除 `asleep`，场景和 GIF 录制仍强制 rAF |
| F033 | 新增 | 分档帧率策略：真实输入 1.5 秒内跟随显示器刷新率不设上限，空闲固定 60 fps，深睡固定 40 fps；定时器用自校正 deadline，单帧超时不会把平均帧率拉低 | Pudding 观感反馈 m11099 | `web/behavior.js` 的 `loop` 调度分支 | 已回退（v0.0.7-beta.6） | 判定依据从 `busyUntil` 改为 `lastInput`，否则空闲小动作会持续续期 `busyUntil`，144Hz 屏上空闲会跑满 144 fps；GIF 录制仍走 rAF。`loop()` 里的局部变量名为 `deepSleep`，与 `frame_summary.busy`（表示「走 rAF」）语义相反，勿混用 |
| F034 | 改造 | 把 `web/` 的混淆标识符整体还原为可读命名并补中文注释，行为保持不变 | Pudding 本地可维护性需求 m11500（PR #56） | `web/*.js` 12 个文件、`docs/FORK_NOTES.md` | 生效中 | 命名锚点是闭源前最后一个开源快照 `a9774b4`（`bec5de6c40`）；导出名与内部函数名存在历史错位（如内部 `capOutside` 导出为 `setYawn`），不要「顺手修正」；`tools/fork-sync/compare.mjs` 的 `web-readable` 快照不受影响，因为它记录的是上游而非 Pudding |
| F035 | 新增 | 诊断上报补渲染后端与窗口状态：`frame_summary` 增加 `gpu`（`UNMASKED_VENDOR_WEBGL` / `UNMASKED_RENDERER_WEBGL`、上下文丢失次数与状态、上下文属性）、`visibility`（`visibilityState` / `hidden` / `hasFocus`）、`viewport`（绘制缓冲尺寸、CSS 尺寸、DPR、`getPixelRatio()`），并把 `busy` 的同义字段补为 `rafLoop` | Pudding 日志实测 m12678：渲染进程 CPU 在启动约 11 分钟后从 ~25% 阶跃到 250–350%，同期 GPU 进程 CPU 归零、drawcall 与三角形不变，需区分「GPU 降级」与「窗口不可见」 | `web/core.js`（`K.gpu`）、`web/behavior.js`（`frame_summary`） | 生效中 | 适配器名在降级后可能变化，因此不缓存，每次上报重新读；`K` 是 `core.js` 顶层的 `const` 词法绑定，`window.K` 为 `undefined`，调试时直接写 `K` 而不是 `window.K`；`webglcontextlost` 只累加计数，不改变渲染行为 |

| F036 | 新增 | 面板每分钟采一次渲染探针：DevTools `Performance.getMetrics`（`ScriptDuration` / `TaskDuration` / `LayoutDuration` / `RecalcStyleDuration` / `ProcessTime` / `ThreadTime` / `JSHeapUsedSize` 等 36 项）、`Runtime.getHeapUsage`、`Memory.getDOMCounters`，写入 `perf.jsonl` 的 `renderer_probe` 事件；同时 `frame_summary` 增加 `workMs.update/hover/render` 三段每帧耗时。另尝试过一次 `SystemInfo.getInfo`，失败时记 `system_info_unavailable` 一条 | Pudding 日志实测 m12837：渲染进程 CPU 在启动约 10 分钟后涨 9 倍，而帧率、drawcall、三角形数全程不变，需要区分「JS 变贵」还是「合成/光栅线程变贵」 | `win/src/main.rs`（`cdp_call`、`metrics_to_map`、`renderer_probe`、`start_renderer_probes`）、`web/behavior.js`（`stat.work`、`workMs`） | 生效中 | `SystemInfo.getInfo` 是**浏览器级** DevTools 域，WebView2 只暴露页面 target，实测返回 `参数错误 (0x80070057)`，故不作为数据来源；`Performance.getMetrics` 必须先 `Performance.enable`，否则返回空数组；WebView2 回传的是 result 对象本身而非 `{id,result}` 信封，两种形状都兼容；首次采样延迟 10 秒，之后每 60 秒一次，累计值原样记录、由读日志方算差分 |
| F037 | 新增 | 「GPU 合成掉到 CPU」全套观测点：① 浏览器参数追加 `--disable-features=...CalculateNativeWinOcclusion`、`--disable-backgrounding-occluded-windows`、`--disable-renderer-backgrounding`、`--disable-background-timer-throttling`，并追加 Chromium 自身日志 `--enable-logging=file --v=1 --log-file=<session>/chrome.log`（`=file` 不能省，GUI 进程没有 stderr，普通 `--enable-logging` 会 `AllocConsole` 弹黑框）；② `perf.jsonl` 的每个进程新增 `threadCount`（Toolhelp32 遍历）；③ `window.jsonl` 每 30 秒一条 `window_probe`（`visible` / `minimized` / `focused` / `rect` / `winVisible` / `iconic` / `winRect` / `dwmCloaked`）；④ `renderer_probe` 增加 `Page.getLayoutMetrics`；⑤ `frame_summary` 的 `renderer` 增加 `frame` / `geometries` / `textures` / `programs`，并新增 `jsMem`；⑥ `web.jsonl` 记录 `focus` / `blur` / `pageshow` / `pagehide` / `resize` 时间线；⑦ 启动时记一条 `browser_args` 记录本次实际参数；⑧ 用 `ICoreWebView2::BrowserProcessId` 记住浏览器进程号，`perf.rs` 用 Toolhelp 快照按父子关系补全进程树（提权启动时 WebView2 的父进程会变成 `explorer.exe`，Job Object 里只剩主进程） | Pudding 日志实测 m13336：beta.5 两个会话都在启动 10–15 分钟后出现渲染进程 CPU 阶跃，`ProcessTime − ThreadTime` 从 2.7% 涨到 86.6%，与 `--disable-gpu-compositing` 对照组的特征重合、与 `--disable-gpu` 全软件组不符，怀疑 Windows 遮挡计算误判导致合成器退回软件 | `win/src/main.rs`（`BROWSER_FEATURE_SWITCHES`、`browser_args`、`window_probe`、`start_window_probes`）、`win/src/perf.rs`（`thread_counts`）、`win/src/logging.rs`（`session_dir`）、`web/behavior.js`、`web/logging.js` | 生效中 | 浏览器参数必须同一次启动内所有 webview 完全一致，否则 Windows 会以 `0x8007139F` 拒绝后续窗口；可用环境变量 `PUDDING_BROWSER_EXTRA` 免重编译追加参数做 A/B；`chrome.log` 仅在诊断日志模式下生成，体积可能较大 |

## 3.1 性能优化回退：`BASELINE[PR46-REVERT]`

用途与结论：把「渲染进程 CPU 阶跃（此前误称为『GPU 掉到 CPU』）」二分定位到具体改动。本地对照构建跑满 14 分 29 秒，渲染进程 CPU 中位 58%、峰值 101%、无阶跃；含全部优化的版本在启动 10–15 分钟后涨到 250–390%。据此判定这批优化是唯一与阶跃同步引入的改动，**自 `v0.0.7-beta.6` 起正式回退**，内存优化后续逐项重新引入并单独验证。

保留全部观测点（F028–F031 / F035 / F036 / F037），仅关闭性能优化：

| 台账 | 关闭的内容 | 当前状态 |
|---|---|---|
| F024 | `--disable-background-networking` / `--disable-sync` / `--disable-extensions` / `--disable-gpu-shader-disk-cache` / `Translate,BackForwardCache,MediaRouter,OptimizationHints` / 48MB 堆上限 | 已移除，回到 KeyCat 原始参数 |
| F037（参数部分） | `CalculateNativeWinOcclusion` / `--disable-backgrounding-occluded-windows` / `--disable-renderer-backgrounding` / `--disable-background-timer-throttling` | 已移除（同属性能/行为干预） |
| F025 | `ICoreWebView2_19::SetMemoryUsageTargetLevel(LOW)` | `apply_low_memory` 变为空函数 |
| F026 | `stencil:false` / `powerPreference:'low-power'` / DPR 上限 1.5 | 回到上游默认（`devicePixelRatio` 原样） |
| F027 | 深睡工作集 trim | `trim_idle_memory` 只记 `{"trimmed":0,"disabled":"baseline"}` |
| F032 / F033 / F054 | 分档帧率（空闲 60 / 深睡 40 fps） | 恢复永远 `requestAnimationFrame` |

**保留不动**：F028–F031 日志系统、F029 进程树采样（含 Job Object 与浏览器进程树兜底）、F030 `frame_summary`、F035 `gpu`/`visibility`/`viewport`、F036 `renderer_probe`/`workMs`、F037 的 `chrome.log` / `threadCount` / `window_probe` / `Page.getLayoutMetrics` / `jsMem` / 窗口事件时间线。

标记规范：源码里用 `PUDDING-BASELINE[PR46-REVERT]` 注释标出每处关闭点。要重新引入某项优化时，搜索该标记即可定位；重新引入后把对应行的「当前状态」改回「生效中」，并在 `CHANGELOG.md` 记一条。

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
