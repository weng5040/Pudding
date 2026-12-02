# 本地开发

面向要改代码的人。只想知道怎么提 PR 的话，看 [CONTRIBUTING.md](../CONTRIBUTING.md)。

## 改哪一块，怎么跑

| 改什么 | 需要 | 怎么跑 |
|---|---|---|
| `web/`（猫、键盘、动作，各平台共用） | Python 3 | `python3 tools/serve.py`，浏览器打开 <http://127.0.0.1:8765/index.html?dev> |
| `win/` | Node.js 22+、Rust、MSVC 与 Windows SDK | `cd win && npm ci && npm start`；出单文件版 `npm run portable` |
| `mac/` | macOS 13+、Xcode 命令行工具 | `sh mac/build.sh && open build/Pudding.app` |
| `linux/` | Node.js 22+、Rust | `cd linux && npm ci && npm run input && npm start`；`npm run check` 把菜单点一遍；打安装包 `npm run dist` |
| `site/`（下载页） | Node.js 22+ | `node tools/site/build.js`，产物在 `_site/` |

当前只发布 Windows。`mac/`、`linux/` 源码保留作为未来适配接口，不进 CI，也不要求每个 PR 三端全改。

mac 版第一次构建时会在 `signing/` 生成一张只属于本机的证书，用来保持「输入监控」授权。它和正式发布用的证书不是一张，不要提交 `signing/`。本地 mac 版和装进「应用程序」的正式版共用设置（defaults 域 `com.weng5040.pudding`），调试时注意别把设置改乱。

## 调试接口

页面地址加 `?dev` 后，控制台里可以用：

| 调用 | 作用 |
|---|---|
| `cat.freeze()` | 停住时间 |
| `cat.step(秒)` | 逐帧推进 |
| `cat.test(名字)` | 播放某个动作 |
| `cat.options({...})` | 临时改外观与行为参数 |
| `cat.reset()` | 回到初始状态 |

截图对比、复现某个姿势时用得上。

## 改代码时守住的约束

- **隐私**：外壳只把「哪个键按下 / 抬起」传给页面，记忆只存次数和时长。不记录、不持久化、不外传具体按键。
- **各端接口保持兼容**：菜单项、设置键名、默认值、`cat.options` 字段在 mac、Windows、Linux 三套外壳里使用同名接口；`win/src/main.rs` 参照 `mac/App.swift`、`mac/AppMenu.swift` 写，`linux/src/main.js` 又是照着 `win/src/main.rs` 写的。改设置键名、默认值或 `cat.options` 时顺手把另外两端源码对齐，避免未来适配返工。
- **`web/` 不分平台**：页面只用 `window.webkit.messageHandlers` 和 `KeyboardEvent.code`，平台差异放在外壳。新增网页到外壳的消息，三端同名的 `catMessage` / `on_cat_message` / `onCatMessage` 接口要一起处理。
- **可调参数只在 `web/tuning.js` 定义**：外壳只存与默认值不同的项，改默认值会影响所有没改过这项的用户。
- **记忆兼容**：`web/life.js` 的 `load()` 只认已知字段，加字段要加进 `DAY_FIELDS`，旧数据缺的按 0。
- **打包范围**：mac 和 Linux 只拷 `web/*.html`、`web/*.js`、`THREE_LICENSE`；下载页只拷 `web/index.html` 和它 `<script src>` 引用的文件，新脚本要写进这个列表。

## 与上游 KeyCat 对齐

Pudding 会持续对照 KeyCat 的新版本，但不直接跟随上游覆盖代码。凡是本地新增、修改或删除的功能：

1. 先在 [FORK_NOTES.md](FORK_NOTES.md) 领一个 `Fxxx` 编号并登记。
2. 代码里在改动处附近加 `PUDDING-FORK[Fxxx]` 标记（Rust/JS 用 `//`，HTML 用 `<!-- -->`，YAML/Markdown 用 `#`）。
3. 删除的功能没有代码位置，只登记在台账里，写清上游原来怎么做、Pudding 为什么删。
4. KeyCat 发新版本时，按 [UPSTREAM_SYNC.md](UPSTREAM_SYNC.md) 生成差异报告，再决定是否移植。

没有 `Fxxx` 的本地改动会在下次对齐时被当成普通差异，容易被漏掉或误覆盖。

## PR 会自动跑什么

- 所有 PR：`PR Check`（版本号格式、`win/tauri.conf.json` 指向、关键文档存在），这是 `beta` 与 `main` 分支保护的 Required check。
- 改了 `win/` 或 `web/`：`Build` 在 Windows 上构建单文件 `Pudding.exe`，产物可在该次运行的页面下载（未签名，装上后不会自动更新）。
- 向 `main` 提 PR：`Main PR Guard / only-beta` 检查来源分支必须是 `beta`。
- `mac/`、`linux/`、`site/` 没有 CI，改这些目录时按上面的命令自测，并在 PR 描述里写清验证方式。
