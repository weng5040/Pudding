# 上游 KeyCat 同步流程

Pudding 以 KeyCat `v1.3.2` 为对照基线。KeyCat 以后发新版本时，用这套流程把上游变化整理成报告，再决定哪些功能移植、哪些保持现状。

## 1. 准备目录

把每个版本的上游源码放在仓库外，目录名带版本号：

```text
C:\Users\admin\Desktop\KeyCat-源码恢复\    ← 当前基线，只比 web-readable/ 子目录
D:\KeyCat\v1.4.0\                          ← 新版本
```

恢复来源可以是官方发布包解包后的资源，也可以是逆向恢复出的可读源码。不要把这些目录放进 Pudding 仓库：它们只用于对照，不参与构建。

**注意基线快照的范围**：`docs/fork-reports/keycat-v1.3.2-web.json` 记录的是恢复目录下的 `web-readable/`（18 个文件），`root` 字段为 `web-readable`。对照新版本时也要指向对方的等价子目录，不要直接传整个恢复目录，否则 `src-tauri/`、`web-original/` 会被算成「新增文件」。

## 2. 生成基线快照

第一次对照某个版本时，先记录它的文件哈希：

```powershell
node tools/fork-sync/compare.mjs --snapshot "C:\Users\admin\Desktop\KeyCat-源码恢复\web-readable" --out docs/fork-reports/keycat-v1.3.2-web.json
```

快照只记录文件路径、大小和哈希，不包含源码内容。以后没有旧版本目录时，也能用这份快照做对比。

自检方法：拿快照和同一目录再比一次，应该得到「新增 0 / 修改 0 / 删除 0」：

```powershell
node tools/fork-sync/compare.mjs --baseline docs/fork-reports/keycat-v1.3.2-web.json --current "C:\Users\admin\Desktop\KeyCat-源码恢复\web-readable"
```

## 3. 对比新版本

```powershell
node tools/fork-sync/compare.mjs `
  --baseline docs/fork-reports/keycat-v1.3.2-web.json `
  --current "D:\KeyCat\v1.4.0\web-readable" `
  --pudding . `
  --label "KeyCat v1.4.0" `
  --out docs/fork-reports/keycat-v1.4.0.md
```

也可以直接比较两个目录：

```powershell
node tools/fork-sync/compare.mjs --baseline "C:\Users\admin\Desktop\KeyCat-源码恢复\web-readable" --current "D:\KeyCat\v1.4.0\web-readable" --pudding . --out docs/fork-reports/keycat-v1.4.0.md
```

报告会给出：

- **新增文件**：新版本最可能出现的新功能，优先看这里。
- **修改文件**：已有功能的行为变化。
- **删除文件**：上游删掉的功能。
- **Pudding 标记**：扫描 `PUDDING-FORK[Fxxx]`，标出 Pudding 当前已经有哪些本地差异。

## 4. 处理顺序

1. **确认版本**：记录 KeyCat 的版本号、发布日期、来源（官方 release、恢复包或本地快照）。
2. **先看新增文件**：把新增的 HTML / JS / Rust 文件与现有功能对照，判断它属于哪个功能块。
3. **再看修改文件**：如果上游只是重构，不用动 Pudding；如果改了用户可见行为，登记到 `docs/FORK_NOTES.md` 的「待评估」。
4. **检查本地标记**：用报告里的「Pudding 标记」确认要改的文件是否已有 `PUDDING-FORK` 标记，避免覆盖 Pudding 已有修改。
5. **选择性移植**：只移植你确认要的功能；移植处加 `PUDDING-FORK[Fxxx]` 标记，并在台账写清「上游原来怎么做 / Pudding 为什么这样改」。
6. **回归验证**：Windows 构建通过，至少跑一次设置窗口、右键菜单、打字跟随和自动更新检查。
7. **提交报告**：把 `docs/fork-reports/keycat-vX.Y.Z.md` 与 `docs/FORK_NOTES.md` 的更新放进同一个 PR，合入 `beta`；不要直接改 `main`。

## 5. 判断规则

- **上游新增、Pudding 没有**：先登记「待评估」，不要默认移植；Windows 单文件版和体积、依赖、交互都要评估。
- **上游修改、Pudding 也有本地改动**：以 `PUDDING-FORK` 标记为准，手工合并，不直接覆盖文件。
- **上游删除、Pudding 仍在使用**：先查 `docs/FORK_NOTES.md` 是否有对应本地功能；没有就补一条「上游已删除，Pudding 保留」。
- **上游只是换个名字/换品牌**：记录下来即可，Pudding 保持自己的品牌和标识。
- **恢复源码是混淆版**：变量名和文件名可能每个版本都变，按功能、页面、消息通道和数据字段对照，不要只按文件哈希判断。

## 6. 每次核对记录

在 `docs/FORK_NOTES.md` 第 1 节更新「上次核对日期」和「Pudding 版本」；在 `docs/fork-reports/` 保留生成的报告。报告的命名统一为 `keycat-vX.Y.Z.md`，快照命名为 `keycat-vX.Y.Z-web.json`（后缀 `-web` 表示只覆盖 `web-readable/`）。

## 7. 不在本流程内的事情

- 不把上游源码、恢复目录、签名文件、构建产物提交进 Pudding。
- 不因为上游发版就自动发 Pudding 版本；按 `docs/RELEASE_CHECKLIST.md` 的 beta → main 流程走。
- 不把上游的品牌、图标、文案原样带进 Pudding 发布物；只移植功能和交互，品牌保持 Pudding。
