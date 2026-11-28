# 参与开发

欢迎提 Issue 和 PR。仓库采用「beta 集成分支 + main 稳定分支」：

```text
feature/* 或 fix/* ──PR──> beta ──beta tag──> 测试
                              │
                              └──多轮修复──> beta ──PR──> main ──正式 tag──> 发布
```

## 提 PR 的流程

```sh
git clone https://github.com/<你的用户名>/Pudding.git
cd Pudding
git remote add upstream https://github.com/weng5040/Pudding.git
git fetch upstream
git switch -c <分支名> upstream/beta
```

改完推到你的 fork，向 `weng5040/Pudding` 的 **`beta`** 分支开 PR，不要直接向 `main` 开 PR。`main` 只接受由维护者从 `beta` 发起的发布 PR，误提到 `main` 会被 `Main PR Guard` 拦下。

第一次提 PR 时 CLA 机器人会在 PR 下留言，读一下 [CLA.md](CLA.md)，同意的话按它的提示回复那句话就签好了，以后的 PR 不用再签。签了 CLA，你仍保留自己代码的版权。

## 本地开发

| 改什么 | 需要 | 怎么跑 |
|---|---|---|
| `web/`（猫、键盘、动作，各平台共用） | Python 3 | `python3 tools/serve.py`，浏览器打开 <http://127.0.0.1:8765/index.html?dev> |
| `mac/` | macOS 13+、Xcode 命令行工具 | `sh mac/build.sh && open build/Pudding.app` |
| `win/` | Node.js 22+、Rust | `cd win && npm ci && npm start`（macOS 上也能跑起来调试，出单文件版要在 Windows 上 `npm run portable`） |
| `linux/` | Node.js 22+、Rust | `cd linux && npm ci && npm run input && npm start`（macOS 上也能跑起来调试，只是收不到全局按键；`npm run check` 把菜单点一遍检查效果，打安装包要在 Linux 上 `npm run dist`） |
| `site/`（下载页） | Node.js 22+ | `node tools/site/build.js`，产物在 `_site/` |

页面地址加 `?dev` 后，控制台里的 `cat.freeze()`、`cat.step(秒)`、`cat.test(名字)` 可以停住时间、逐帧推进、播放某个动作，方便截图对比。

mac 版第一次构建时会在 `signing/` 生成一张只属于你这台机器的证书，用来保持「输入监控」授权。它和正式发布用的证书不是一张，不要提交 `signing/`。本地的 mac 版和装在「应用程序」里的正式版共用设置（defaults 域 `com.weng5040.pudding`），调试时注意别把设置改乱。当前 mac/linux 只作为未来适配接口保留，不进入 CI、不发布。

## 与上游 KeyCat 对齐

Pudding 会持续对照 KeyCat 的新版本，但不直接跟随上游覆盖代码。凡是本地新增、修改或删除的功能：

1. 先在 [docs/FORK_NOTES.md](docs/FORK_NOTES.md) 领一个 `Fxxx` 编号并登记。
2. 代码里在改动处附近加 `PUDDING-FORK[Fxxx]` 标记（Rust/JS 用 `//`，HTML 用 `<!-- -->`，YAML/Markdown 用 `#`）。
3. 删除的功能没有代码位置，只登记在台账里，写清上游原来怎么做、Pudding 为什么删。
4. KeyCat 发新版本时，按 [docs/UPSTREAM_SYNC.md](docs/UPSTREAM_SYNC.md) 生成差异报告，再决定是否移植。

没有 `Fxxx` 的本地改动会在下次对齐时被当成普通差异，容易被漏掉或误覆盖。

## 改代码时守住的约束

- **隐私**：外壳只把「哪个键按下 / 抬起」传给页面，记忆只存次数和时长。不记录、不持久化、不外传具体按键。
- **各端接口保持兼容**：菜单项、设置键名、默认值、`cat.options` 字段在 mac、Windows、Linux 三套外壳里使用同名接口；`win/src/main.rs` 参照 `mac/App.swift`、`mac/AppMenu.swift` 写，`linux/src/main.js` 又是照着 `win/src/main.rs` 写的。当前只发布 Windows，不要求每个 PR 三端全改；改设置键名、默认值或 `cat.options` 时要顺手把另外两端源码对齐，避免未来适配返工。
- **`web/` 不分平台**：页面只用 `window.webkit.messageHandlers` 和 `KeyboardEvent.code`，平台差异放在外壳。新增网页到外壳的消息，三端同名的 `catMessage` / `on_cat_message` / `onCatMessage` 接口要一起处理。
- **可调参数只在 `web/tuning.js` 定义**：外壳只存与默认值不同的项，改默认值会影响所有没改过这项的用户。
- **记忆兼容**：`web/life.js` 的 `load()` 只认已知字段，加字段要加进 `DAY_FIELDS`，旧数据缺的按 0。
- **打包范围**：mac 和 Linux 只拷 `web/*.html`、`web/*.js`、`THREE_LICENSE`；下载页只拷 `web/index.html` 和它 `<script src>` 引用的文件，新脚本要写进这个列表。

## PR 检查

PR 会自动跑这些检查（第一次在本仓库提 PR 的话，可能要等维护者批准后才会运行）：

- 所有 PR：`PR Check` 轻量检查（版本号格式、`win/tauri.conf.json` 指向、关键文档存在），这个检查是 `beta` 和 `main` 分支保护的 Required check。
- 改了 `win/` 或 `web/`：`Build` workflow 在 Windows 上构建单文件 `Pudding.exe`，产物可以在这次运行的页面下载（未签名，装上后不会自动更新）。
- 向 `main` 提 PR：`Main PR Guard / only-beta` 会检查来源分支必须是 `beta`。
- `mac/`、`linux/`、`site/` 目前没有 CI；改这些目录时按上面的本地命令自测，并在 PR 描述里写清验证方式。

检查通过、维护者看过之后 squash 合入 `beta`。beta 经过多轮 tag 测试后，由维护者发 `beta -> main` 的发布 PR，用 merge commit 合入 `main`，再从 `main` 打正式 tag。

## Issue

Bug 和建议直接开 Issue。想做一个新功能或改现有功能，先用「功能」模板开 Issue 说清楚目标和各端改动，对齐之后再写代码，PR 描述里写 `Closes #编号`。修 bug、改文案这类小改动可以直接提 PR。

## 许可

你的贡献按 [GPL-3.0](LICENSE) 并入本仓库，同时按 [CLA](CLA.md) 授权给维护者。
