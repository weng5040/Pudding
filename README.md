<p align="center"><img src="site/icon.png" width="96" height="96" alt="Pudding"></p>

# Pudding

一只住在你桌面上的猫。它趴在一把小键盘前，你打字，它也伸爪子跟着按；你晃鼠标，它扭头盯着看。摸摸头会眯眼呼噜，太久没人理就睡着，被烦到了会用尾巴捶桌子。

Pudding 是 [KeyCat](https://github.com/ElloboDK/KeyCat) 最后一份公开源码（v1.1.3，GPL-3.0）的复刻分支：改名、只构建和发布 Windows 版，之后按自己的需要精简与加功能。当前前端与设置能力已对齐到新版桌面猫的实现；Linux 与 macOS 的构建脚本仍保留在仓库里，作为以后跨平台发布的接口，暂不进入 CI。

上游已于 2026-11-26 抹掉 Git 历史并闭源。本仓库基于闭源前最后一份完整源码；如果本地保留 `reference/upstream-1.3.2-decompiled` 参考目录或分支，仅作功能对照参考，不参与产品构建、不合并、不推送。

## 安装（Windows）

从 [Releases](https://github.com/weng5040/Pudding/releases) 下载：

| 文件 | 说明 |
| --- | --- |
| `Pudding.exe` | 单文件绿色版，前端资源已打进 exe，放到任意目录双击就能跑 |

没有代码签名，SmartScreen 拦下来时点「更多信息 → 仍要运行」。需要系统有 WebView2 Runtime（Windows 10 1803 及以上、Windows 11 自带）。

配置存放在 `%APPDATA%\com.weng5040.pudding\`。换新版本时直接用新的 `Pudding.exe` 覆盖旧的即可，配置不受影响；程序自己也会检查更新，下载完成后按提示确认，它会退出、替换自身并重新启动。

## 从源码构建（Windows）

```bat
cd win
npm ci
npm run portable    :: 只出单文件 Pudding.exe
```

产物：`win/target/release/Pudding.exe`。推 `vX.Y.Z-beta.N` tag（来自 `beta` 分支）时 CI 构建并发布 Pre-release；推 `vX.Y.Z` tag（来自 `main` 分支）时构建、签名并发布正式 Release，同时生成 `latest.json` 供自动更新使用。

需要 Node.js 22+ 和 Rust stable，在 Windows 上执行。`mac/`、`linux/` 的构建脚本仍然保留，只是不再进入 CI。

## 和它相处

猫住在 Windows 的托盘里。**右键猫**或点图标打开菜单，**按住猫的身体**可以把它拖到别处。

**摸摸它。** 鼠标按在猫头上就是摸头，它会眯眼，摸久了会呼噜、踩奶（声音默认关着，在「养猫设置…」的「习性」页能打开）。双击猫头等于对它慢眨眼，它可能会眨回来。

**它自己会找事做。** 闲着的时候会到处看看、伸懒腰、打哈欠；睡着后还没人理，它会扑到键盘上趴成一团，脸埋在两只爪子中间睡，睡熟了爪子还会抽一下。

**它认得几个快捷键。** 连按退格它会冒汗，保存时点头，复制时把东西举到头顶，粘贴时放下。

**它也会照顾你。** 连续工作 50 分钟左右，它会扑上键盘提醒你休息：先撅着屁股盯住键盘，再整只趴下霸占它。你还想打字，它会举起一只爪子亮出肉垫拦你；你停手一会儿，它会眯着眼自己乱按几个键。离开一会儿或者摸摸它（再给你 10 分钟），它就会下来。深夜还在用电脑，它会犯困、催你去睡。

**它有自己的日子。** 圣诞、万圣节、春节和你们认识的纪念日，它会戴上帽子或围巾；冬天会缩成一团。几天没见面它会生闷气，摸一会儿就好了。

## 打扮它

右键菜单打开「养猫设置…」，里面分「外观 / 桌面 / 习性 / 提醒 / 系统」五页：

- **外观**：毛色（黑猫、橘猫、三花、暹罗、布偶、德文卷毛等 11 种）、大小、眼睛颜色和高光、手套颜色、项圈、腮红。暹罗和布偶的脸、耳朵、爪子默认是柔和渐变，想要清楚的硬边可以关掉「重点色柔和渐变」。
- **桌面**：键盘颜色、鼠标线，还有透明度。猫挡住你要看的字时，把透明度调低一点。
- **习性**：多久睡着、要不要呼噜声，也可以给它选个性格（高冷、粘人、暴躁、胆小），逐项调烦躁、好奇、呼噜和休息提醒；底下的按钮能让它当场演示各种动作。

## 自己捏一只猫

在「养猫设置…」的外观页点「捏一只猫…」，可以按颜色、花纹、眼睛、爪子等项拼一只自己的猫，最多存 8 只；桌面页的「定制键盘…」可以给键盘换配色，也能存 8 套。

## 今日小结和动图

「今日小结…」记着今天你按了多少键（每 300 下换一条小鱼干）、摸了它几次、它睡了多久，还有你们的关系到了哪一级，可以存成图片。「拍一张动图」会录一段 3 秒的 GIF。两种图片都存在「图片/Pudding」文件夹。

Pudding 只记这些次数，不记你按了哪些键。

## 常见问题

**玩游戏时猫不动了？** 很多游戏以管理员身份运行，普通权限的 Pudding 收不到发给它们的按键。在「养猫设置…」的「系统」页打开「以管理员身份运行」，确认一次 UAC 就好。

- 同时开着开机自启的话，之后登录和手动打开都不再弹 UAC（只对装在 Program Files 里的 Pudding 有效）。没开开机自启，每次打开都会弹。
- 关掉这个选项后，下次启动 Pudding 才会恢复普通权限。
- 以管理员身份运行时，录屏软件按窗口抓不到猫，请改用整屏采集。
- 独占全屏的游戏会盖住所有窗口，猫也看不到了，请把游戏改成无边框窗口模式。

**它会偷看我打的字吗？** 不会。Pudding 只知道哪个键被按下、什么时候抬起，用来让爪子落在对应的位置。它只存次数和时长，不存按键内容，除了检查和下载更新也不联网。代码都在这里，可以自己查。

## 从 KeyCat 迁移

Pudding 换了应用标识（`com.weng5040.pudding`），配置目录和 KeyCat 不同，第一次打开会是一张白纸。想沿用旧设置，退出两个程序后把 `%APPDATA%\com.ellobok.keycat\settings.json` 复制到 `%APPDATA%\com.weng5040.pudding\settings.json` 即可。

## 目录

```
web/     各平台共用的 three.js 场景：猫、键盘、动作。tuning.js 是可调参数和性格的唯一来源，
         life.js 是猫记住的东西，stats.html 是今日小结
win/     Windows 外壳（Tauri 2，Rust）：托盘、全局键鼠钩子、自动更新，页面由系统 WebView2 绘制
mac/     macOS 外壳（Swift）：浮窗、菜单、键鼠监听、自动更新、构建 / 签名 / 打包脚本（预留）
linux/   Linux 外壳（Electron）：托盘、自动更新、AppImage 和 deb 打包；input/ 是监听 X11 键鼠的小程序
         （Rust，XInput2）（预留）
site/    下载页（预留）
assets/  README 和下载页用的动图
tools/   开发用脚本：serve.py 起本地服务，其余脚本生成动图、截图对比；fork-sync/ 对比 KeyCat 上游版本
```

## 参与贡献

本地开发、代码约束和 PR 检查见 [CONTRIBUTING.md](CONTRIBUTING.md)；分支、Issue、版本和发布流程见 [docs/PROJECT_MANAGEMENT.md](docs/PROJECT_MANAGEMENT.md)；与上游 KeyCat 的功能差异记录在 [docs/FORK_NOTES.md](docs/FORK_NOTES.md)，新版本对照方法见 [docs/UPSTREAM_SYNC.md](docs/UPSTREAM_SYNC.md)。

## 许可

Pudding 按 [GNU General Public License v3.0](LICENSE) 开源。原始代码 Copyright (C) 2026 ElloboDK；Pudding 分支的修改 Copyright (C) 2026 weng5040。你可以自由使用、修改和再分发；再分发时（包括改过的版本）必须同样按 GPL-3.0 提供源码。

three.js 为 MIT 许可（见 `web/THREE_LICENSE`），Tauri 为 MIT / Apache-2.0 双许可。
