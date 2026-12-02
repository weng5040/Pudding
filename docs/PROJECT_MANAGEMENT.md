# Pudding 项目管理手册

> 仓库：<https://github.com/weng5040/Pudding>
> 适用对象：维护者、贡献者、发布负责人
> 文档版本：1.4（2026-11-28，发布策略修订：改为「beta 集成分支 + main 稳定分支」，beta 迭代测试后经发布 PR 合入 main）
> 配套文件：[CONTRIBUTING.md](../CONTRIBUTING.md)、[DEVELOPMENT.md](DEVELOPMENT.md)、[CLA.md](../CLA.md)、[CHANGELOG.md](../CHANGELOG.md)、[SECURITY.md](../SECURITY.md)、[发布检查清单](RELEASE_CHECKLIST.md)

---

## 0. 这份文档管什么

这份手册定义 Pudding 从「有人提 Issue」到「用户装上正式版」的完整流程，包括：

- 分支怎么开、PR 怎么提、怎么审、怎么合；
- Issue 怎么分类、怎么排优先级、怎么进里程碑；
- 版本号怎么定，Dev build / Beta / 正式版分别怎么发；
- CI 做什么、发布需要哪些材料、出问题怎么回滚；
- 文档、许可证、CLA、安全与隐私方面的硬约束。

**权威顺序**：本手册负责「项目管理流程」；[CONTRIBUTING.md](../CONTRIBUTING.md) 负责「贡献入口」，[DEVELOPMENT.md](DEVELOPMENT.md) 负责「本地开发环境与代码约束」；[CLA.md](../CLA.md) 负责「贡献授权」。三者冲突时，以更严格的那份为准，并在同一周内修正文档。

---

## 1. 项目现状与目标

### 1.1 项目是什么

Pudding 是一个 Windows 桌面宠物：一只猫趴在键盘前，跟随打字伸爪、追鼠标、被摸头会呼噜，并带休息提醒。它是 KeyCat 最后公开源码（v1.1.3，GPL-3.0）的复刻分支，改名为 Pudding。当前只构建和发布 Windows 单文件版；`mac/` 与 `linux/` 的源码保留，作为未来适配接口，不进入 CI、不发布。

技术结构：

| 目录 | 作用 | 是否进 CI |
| --- | --- | --- |
| `web/` | 共享的 three.js 场景、交互逻辑、设置页 | 是（与 `win/` 一起构建） |
| `win/` | Tauri 2 + Rust 的 Windows 外壳 | 是 |
| `mac/` | Swift 外壳，源码保留 | 否（当前不发布） |
| `linux/` | Electron 外壳，源码保留 | 否（当前不发布） |
| `site/` | 下载页 | 否（按需构建） |
| `tools/` | 开发脚本、站点构建脚本 | 否 |

**产品目标**：保持单文件绿色版、安装简单、自动更新可靠；在 Windows 上把桌面猫的交互做稳。

**当前非目标**：正式发布 macOS / Linux 版本（只保留源码适配接口，未来需要时再单独立项）；做账号系统、云同步、任何形式的按键内容采集。

### 1.2 当前基线（2026-11-28）

- 文档编写时 `main` 基线：`4859b71`（v0.0.4 后的设置窗口修复）；本手册合并后以 `git log` 为准。
- 最新稳定版本：`v0.0.4`（2026-11-28）。
- 长期分支：
  - `beta`：集成分支。所有功能、修复、文档、重构 PR 的默认目标分支；beta 版本从 `beta` 打 `vX.Y.Z-beta.N` tag，发布 GitHub Pre-release 供测试。
  - `main`：稳定分支。只接受由 `beta` 发起的发布 PR；正式版本从 `main` 打 `vX.Y.Z` tag。
  - `cla-signatures`：CLA 机器人写入签名数据的分支；**仓库初始化时必须手动创建**（从 `main` 建分支，放 `signatures/cla.json`，初始内容 `{"signedContributors":[]}`），否则首次 PR 的 CLA 检查会报 `Branch cla-signatures not found`。**不要手动改签名数据、不要合并进 main**。
- 临时分支从 `beta` 切出、合回 `beta`；`main` 不接普通功能分支。
- 已清理/仅本地的引用：
  - `feat/keyboard-sound` 等历史功能分支已在远端清理，需要时从 `beta` 重新开。
  - `reference/upstream-1.3.2-decompiled` 不是远端分支；如果本地还保留这个目录或分支，**只作对照，不是产品代码，永远不合并、不推送**。

### 1.3 成熟度盘点

| 能力 | 当前状态 | 本手册的处理 |
| --- | --- | --- |
| 分支模型 | 原先只有 `main` + 功能分支；现已建立 `beta` 集成分支 | 按 `beta` 集成分支 + `main` 稳定分支运行，遵守命名与流转规则 |
| PR 模板 | 只有「改动 / 验证」两段 | 换成带检查项的完整模板 |
| Issue 模板 | 只有功能模板 | 增加 Bug 模板、关闭空白 Issue |
| 代码归属 | 无 CODEOWNERS | 增加 `CODEOWNERS`，默认维护者审查 |
| 变更日志 | 只有 `docs/release-notes/v0.0.1.md` | 增加根目录 `CHANGELOG.md` |
| 安全策略 | 无 | 增加 `SECURITY.md` |
| 发布流程 | 有 `build.yml`，但无检查清单 | 增加 `docs/RELEASE_CHECKLIST.md` |
| 版本约束 | `win/package.json` 是唯一来源，CI 会校验 tag | 写入版本管理章节并固定下来 |
| 标签 / 里程碑 | 尚未体系化 | 给出标签表、优先级、里程碑规则 |

---

## 2. 五条不可破坏的管理原则

1. **`main` 始终可发布，`beta` 负责集成。** 日常功能、修复、文档、重构一律先合入 `beta`；只有 `beta` 测试通过后，才通过发布 PR 合入 `main`。半成品留在功能分支或 `beta`，不靠「先合了再说」。
2. **一个 PR 只做一件事。** 能拆就拆；格式化、重命名、功能混在一个 PR 里，审查成本会成倍增加。
3. **隐私是硬约束。** 只传按键按下/抬起事件，不记录按键内容；统计只保存次数、时长等聚合数据。任何新增网络请求、新增依赖、新增日志字段都要单独说明。
4. **三端接口保持可适配，发布只做 Windows。** 菜单项、设置键名、默认值、`cat.options` 在 `mac/`、`win/`、`linux/` 三套外壳里使用同名接口；`win/src/main.rs` 参照 `mac/App.swift`、`mac/AppMenu.swift` 写，`linux/src/main.js` 参照 `win/src/main.rs` 写。当前 CI 与 Release 只构建 Windows，mac/linux 不参与发布门禁；涉及设置键名、默认值或 `cat.options` 的改动，要顺手把另外两端源码对齐，避免未来适配返工。
5. **可调参数只有一个来源。** 所有可调参数只在 `web/tuning.js` 定义；`web/life.js` 的 `load()` 只认已知字段，新字段必须加入 `DAY_FIELDS`，否则老配置会丢。

补充约束：项目是 GPL-3.0 衍生作品，必须保留版权与许可证；首次贡献必须签 CLA；`reference/`、`signing/`、`snaps/` 已在 `.gitignore` 中，禁止把签名私钥或反编译参考物提交进仓库。

---

## 3. 角色与权限

| 角色 | 当前人选 | 职责 |
| --- | --- | --- |
| 维护者（Maintainer） | `@weng5040` | 最终审查、合并、打 tag、发布、管理 Secrets、分支保护、CLA allowlist |
| 贡献者（Contributor） | 任何人 | 提 Issue、fork、开分支、提 PR、签 CLA、按模板自测 |
| CLA 机器人 | `contributor-assistant` | 在 PR 中提示签署，把签名写入 `cla-signatures` 分支 |
| GitHub Actions | `build.yml` / `cla.yml` / `pr-check.yml` | 构建、版本校验、签名、创建 Release、CLA 检查、全量 PR 基础检查 |

当前是单人维护，维护者同时承担「发布负责人」。如果以后增加第二位长期维护者：

- 在 `CODEOWNERS` 中按目录拆分审查责任；
- 发布权限仍只给一个人，避免同时打 tag；
- 把「发布负责人」写进里程碑，每次发版前确认。

---

## 4. 分支模型

### 4.1 beta 集成分支 + main 稳定分支

Pudding 采用两个长期分支：

- `beta`：集成分支。所有功能、修复、文档、重构 PR 默认合入这里；每个测试版本从 `beta` 打 `vX.Y.Z-beta.N` tag。
- `main`：稳定分支。只接收 `beta -> main` 的发布 PR；正式版本从 `main` 打 `vX.Y.Z` tag。

这样测试版本不会直接进入正式版代码线；`main` 始终对应已经过 beta 测试的快照。

| 分支 | 类型 | 从哪来 | 合到哪 | 用途 |
| --- | --- | --- | --- | --- |
| `beta` | 长期 | — | — | 日常集成分支，所有 PR 的默认目标 |
| `main` | 长期 | — | — | 稳定发布分支，只接 `beta` 的发布 PR |
| `feat/<slug>` | 临时 | `beta` | `beta`（squash） | 新功能 |
| `fix/<slug>` | 临时 | `beta` | `beta`（squash） | 普通 Bug 修复 |
| `docs/<slug>` | 临时 | `beta` | `beta`（squash） | 纯文档 |
| `chore/<slug>` | 临时 | `beta` | `beta`（squash） | 构建、依赖、杂项 |
| `hotfix/<x.y.z>` | 临时 | `main` 或 `beta` | `beta`（再随发布 PR 合入 `main`） | 线上紧急修复；不直接进 `main` |

### 4.2 命名规则

- 全部小写，单词用短横线连接：`feat/keyboard-sound`、`fix/paw-position`。
- 可选带 Issue 号：`fix/123-paw-position`。
- 禁止用中文、空格、`#`、日期作为分支名。
- 功能分支生命周期尽量不超过两周；超过两周的 PR 要拆或转为 Draft。

### 4.3 分支流转图

```mermaid
gitGraph
    commit id: "v0.0.4"
    branch beta
    commit id: "feat: 新版设置"
    commit id: "fix: 设置保存"
    commit id: "chore(release): 0.0.5-beta.1" tag: "v0.0.5-beta.1"
    commit id: "fix: beta.1 问题"
    commit id: "chore(release): 0.0.5-beta.2" tag: "v0.0.5-beta.2"
    checkout main
    merge beta id: "release: 0.0.5"
    commit id: "chore(release): 0.0.5" tag: "v0.0.5"
```

规则：

1. 功能、修复、文档 PR 一律从 `beta` 切出，合回 `beta`。
2. `beta` 上测试稳定后，把 `win/package.json` 版本改为正式版，写 `CHANGELOG.md` 与 `docs/release-notes/vX.Y.Z.md`。
3. 从 `beta` 向 `main` 开唯一允许的发布 PR，使用 **Merge commit** 合并，保留 beta 的提交历史。
4. 合并后在 `main` 上打 `vX.Y.Z` tag，触发正式 Release。
5. 发布后 `main` 与 `beta` 保持父子关系；下一次从 `beta` 继续开发，不再从 `main` 开功能分支。

### 4.4 分支保护（必须在 GitHub 设置里打开）

**`main` 分支保护**

打开路径：仓库 **Settings → Branches → Add branch protection rule**，分支名填 `main`。

必须开启：

- [x] **Require a pull request before merging**
  - Require approvals：**0**（单人维护阶段；有第二位维护者后改为 1）
  - Dismiss stale pull request approvals when new commits are pushed
  - Require review from Code Owners：暂不开启（单人或只有一位可审查的维护者时，自己的 PR 无法满足 Code Owner 审查；增加第二位维护者后再开启）
- [x] **Require status checks to pass before merging**
  - 选择 `PR Check` workflow 的 `pr-check` job（GitHub 界面显示为 `PR Check / pr-check`）。
  - 选择 `Main PR Guard` workflow 的 `only-beta` job（GitHub 界面显示为 `Main PR Guard / only-beta`），确保来源分支必须是 `beta`。
  - `Build` workflow 的 Windows 构建（`Build / windows`）作为代码 PR 的额外检查，不设为 Required check。
  - **为什么 `pr-check` 是 Required**：`build.yml` 的 PR 触发带 `paths` 过滤（只含 `win/**`、`web/**` 和自身），纯文档 PR 不会触发；`pr-check.yml` 没有 paths 过滤，所有 PR 都能通过。
  - Require branches to be up to date before merging
- [x] **Require conversation resolution before merging**
- [x] **Do not allow bypassing the above settings**（Include administrators）
- [x] **Restrict force pushes**（禁止 force push）
- [x] **Restrict deletions**（禁止删除 main）

**`beta` 分支保护**

同样路径，分支名填 `beta`：

- [x] **Require a pull request before merging**（Approvals 0）
- [x] **Require status checks to pass before merging**：选择 `pr-check`；`Build / windows` 作为代码 PR 的额外检查。
- [x] **Require branches to be up to date before merging**
- [x] **Require conversation resolution before merging**
- [x] **Do not allow bypassing the above settings**
- [x] **Restrict force pushes** / **Restrict deletions**

**仓库合并设置**（Settings → General → Pull Requests）：保留 `Allow squash merging` 与 `Allow merge commits`，关闭 `Allow rebase merging`。功能/修复 PR 到 `beta` 用 squash；`beta` → `main` 用 merge commit 保留发布边界。

### 4.5 落地检查

- 新仓库初始化时先创建 `beta`（从当前 `main` 切出），再打开两条分支保护。
- 任何功能分支 PR 如果目标写成 `main`，`Main PR Guard / only-beta` 会直接失败；把它改到 `beta` 重新开。
- 如果误把 `main` 的提交直接推到远端，先停止后续操作，按 9.5 处理；不要用 force push 掩盖问题。
- `reference/upstream-1.3.2-decompiled` 如果本地保留，只作技术对照，不合并、不推送。

---

## 5. Issue 管理

### 5.1 Issue 类型

| 类型 | 模板 | 标签 | 用途 |
| --- | --- | --- | --- |
| Bug | `.github/ISSUE_TEMPLATE/bug.yml` | `bug` | 可复现的异常、崩溃、回归 |
| 功能建议 | `.github/ISSUE_TEMPLATE/feature.yml` | `feature` | 新功能、交互改进 |
| 文档 | 无模板，直接开 | `docs` | README、CONTRIBUTING、发布说明错误 |
| 问题咨询 | 无模板，直接开 | `question` | 使用问题；能进 FAQ 的后续补进 README |

`.github/ISSUE_TEMPLATE/config.yml` 关闭空白 Issue，把「下载地址」「常见问题」放到 contact links，减少无效报告。

### 5.2 标签体系

在 **Issues → Labels** 中创建（颜色可按 GitHub 默认调整）：

| 标签 | 颜色建议 | 含义 |
| --- | --- | --- |
| `bug` | `#d73a4a` | 确认或疑似缺陷 |
| `feature` | `#a2eeef` | 功能建议 |
| `docs` | `#0075ca` | 文档相关 |
| `question` | `#d876e3` | 使用咨询 |
| `good first issue` | `#7057ff` | 适合第一次贡献 |
| `help wanted` | `#008672` | 维护者希望外部帮忙 |
| `needs-repro` | `#fbca04` | 信息不足，等待复现 |
| `needs-info` | `#fbca04` | 等待补充版本、系统、日志 |
| `duplicate` | `#cfd3d7` | 重复 Issue |
| `wontfix` | `#6a737d` | 明确不做，需写原因 |
| `priority:P0` | `#b60205` | 崩溃、数据丢失、安全问题 |
| `priority:P1` | `#d93f0b` | 核心交互不可用 |
| `priority:P2` | `#fbca04` | 普通缺陷或计划内功能 |
| `priority:P3` | `#0e8a16` | backlog / 有空再做 |
| `release-blocker` | `#000000` | 阻止当前 milestone 发布 |

### 5.3 优先级判定

| 级别 | 判定标准 | 目标处理 |
| --- | --- | --- |
| P0 | 启动崩溃、更新失败导致无法使用、数据丢失、安全漏洞 | 当天响应；必要时走 hotfix |
| P1 | 核心交互坏掉（猫不显示、不跟随打字、设置无法保存） | 当前 milestone 内修复 |
| P2 | 一般 Bug、明确的小功能 | 下一个 minor 或 patch |
| P3 | 体验优化、边缘场景、想法 | backlog，不承诺时间 |

### 5.4 里程碑（Milestone）

- 每个版本建一个里程碑，名称与版本号一致：`v0.1.0`、`v0.2.0`。
- 里程碑描述写三件事：**目标**（这一版要解决什么）、**范围**（哪些 Issue/PR 必须进）、**验收**（怎么算完成）。
- 每个 Issue / PR 最多属于一个里程碑；没有 milestone 的 Issue 定期在 triage 中处理。
- 发布后关闭里程碑；未完成项移到下一个里程碑或退回 backlog，不留在已关闭里程碑里。

### 5.5 Projects 看板

建一个仓库级 Project，列固定为：

`Inbox → Triaged → Ready → In Progress → In Review → Done`

- 新 Issue 自动进 `Inbox`；
- 每周 triage 后移到 `Triaged` 或关闭；
- 决定要做的进 `Ready` 并挂 milestone；
- PR 打开后关联 Issue，卡片进 `In Review`；
- 合并后自动或手动移到 `Done`。

### 5.6 Issue 生命周期

1. 提交：用户按模板填写，缺信息会被打 `needs-info`。
2. 分类：维护者 3 个工作日内给标签与优先级。
3. 接受：进入 milestone 或 `Ready`。
4. 实现：PR 描述写 `Closes #123`。
5. 关闭：PR 合并自动关闭；不修复的写清原因并打 `wontfix`。

**响应预期**：首次响应 3 个工作日内；不承诺具体修复时间。P0 优先于一切。

---

## 6. PR 流程

### 6.1 贡献者操作步骤

```bash
# 1. fork 后克隆自己的仓库
git clone https://github.com/<你的用户名>/Pudding.git
cd Pudding

# 2. 添加上游
git remote add upstream https://github.com/weng5040/Pudding.git

# 3. 从最新 beta 开分支
git fetch upstream
git switch beta
git merge --ff-only upstream/beta
git switch -c feat/short-name

# 4. 开发、提交
git add <改动的文件>
git commit -m "feat(web): 增加键盘音效开关"

# 5. 推送并开 PR（目标分支必须是 beta）
git push -u origin feat/short-name
```

首次 PR 会收到 CLA 机器人评论，按提示在 PR 里回复签署语句；不签 CLA 的 PR 不进入审查队列。

### 6.2 PR 必须满足的条件

- 标题符合 Conventional Commits（见第 7 节），因为 squash 后它将成为 `beta` 的提交标题。
- 描述使用仓库模板，写清「改了什么、为什么、怎么验证」。
- 关联 Issue：`Closes #123`。
- 只包含一个主题；无关的格式化、重命名拆出去。
- UI 改动附截图或 GIF；交互改动附操作步骤。
- 本地至少跑过与改动相关的构建：
  - `win/` 或 `web/`：`cd win && npm ci && npm run portable`（或至少 `npm start` 手动验证）
  - `mac/`：`sh mac/build.sh`
  - `linux/`：`cd linux && npm ci && npm run check && npm start`
  - `site/`：`node tools/site/build.js`
- 涉及设置项时，确认 `mac/`、`win/`、`linux/` 三套外壳的键名、默认值、`cat.options` 接口保持同名；mac/linux 不参与发布，但接口要对齐。
- 涉及 `web/tuning.js` 时，确认没有在别处复制参数。
- 涉及 `web/life.js` 新字段时，确认加入 `DAY_FIELDS` 并测试旧配置加载。

### 6.3 维护者审查清单

**功能与正确性**

- [ ] 改动是否解决了 Issue 描述的问题，没有夹带无关改动？
- [ ] 边界情况：多显示器、不同 DPI、输入法、窗口失焦、休眠唤醒是否考虑？
- [ ] 是否引入新的网络请求、新依赖、新日志字段？如果有，隐私与体积影响是否说明？
- [ ] 是否影响自动更新、单文件打包、配置文件路径？

**代码与结构**

- [ ] 是否符合 `docs/DEVELOPMENT.md` 的代码约束？
- [ ] `web/tuning.js` 是否仍是唯一参数来源？
- [ ] `web/life.js` 的新字段是否加入 `DAY_FIELDS`？
- [ ] `mac/`、`win/`、`linux/` 的菜单、设置键名、默认值、`cat.options` 接口是否保持同名（不要求每次 PR 三端全改，但改接口时要对齐）？
- [ ] 打包范围是否仍然只包含允许的文件？

**验证**

- [ ] CI 的 Windows 构建通过。
- [ ] 作者提供了可复现的验证步骤或截图/GIF。
- [ ] 维护者在本地或测试机抽验关键路径。

**合并**

- [ ] 普通功能/修复 PR 使用 **Squash and merge** 合入 `beta`；`beta` → `main` 使用 merge commit（见 6.4）。
- [ ] Squash 标题符合 Conventional Commits。
- [ ] 合并后删除远程功能分支。
- [ ] 确认 Issue 被 `Closes #` 自动关闭。

### 6.4 合并策略

| 场景 | 策略 |
| --- | --- |
| 功能 / 修复 / 文档 PR → `beta` | **Squash and merge**，一个 PR 对应一个干净提交 |
| `beta` → `main` 发布 PR | **Merge commit**，保留 beta 的提交历史与发布边界；不要 squash |
| `hotfix/*` → `beta` | 先修在 `hotfix`，PR 合入 `beta`；随后按发布 PR 合入 `main` |
| `main` → `beta`（同步） | 正常不需要；`main` 是 `beta` 的后代。若 `main` 有独立修复，先合回 `beta` 再走发布 PR |

禁止：直接向 `main` push、force push 已审查的 PR（除非维护者明确要求并通知审查人）、把 `reference/` 分支合入任何产品分支。

---

## 7. 提交信息与变更日志

### 7.1 Conventional Commits

格式：

```
<type>(<scope>): <subject>

<body 可选，说明为什么>

<footer 可选，BREAKING CHANGE / Closes #123>
```

| type | 用途 | 示例 |
| --- | --- | --- |
| `feat` | 新功能 | `feat(win): 增加开机自启开关` |
| `fix` | Bug 修复 | `fix(web): 修复多显示器下爪子偏移` |
| `docs` | 文档 | `docs: 补充发布检查清单` |
| `style` | 不影响逻辑的格式 | `style(web): 统一缩进` |
| `refactor` | 重构，不改行为 | `refactor(win): 抽出更新检查函数` |
| `perf` | 性能优化 | `perf(web): 降低空闲帧率` |
| `test` | 测试 | `test(web): 增加 life.js 兼容性用例` |
| `build` | 构建 / 依赖 | `build(win): 升级 tauri-cli` |
| `ci` | CI 配置 | `ci: 增加 dev build artifact` |
| `chore` | 杂项 | `chore: 清理未使用素材` |
| `revert` | 回滚 | `revert: 回滚键盘音效默认开启` |

scope 建议：`web`、`win`、`mac`、`linux`、`site`、`tools`、`ci`、`docs`。

规则：

- subject 用祈使句，不超过 50 个字符（中文按字符计），结尾不加句号。
- 正文写「为什么」，不要复述 diff。
- 破坏性变更：type 后加 `!`，并在 footer 写 `BREAKING CHANGE: 说明`。
- 一个提交只做一件事；PR 内允许多个提交，合并时 squash。

### 7.2 CHANGELOG

- 根目录 `CHANGELOG.md` 遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 结构。
- 每次发布前把 `[Unreleased]` 的内容整理到新版本标题下，写日期。
- 分类固定：`Added` / `Changed` / `Deprecated` / `Removed` / `Fixed` / `Security`。
- 用户能感知的改动必须写；纯内部重构可不写。
- 发布说明 `docs/release-notes/vX.Y.Z.md` 是给用户看的精简版，`CHANGELOG.md` 是完整账本，两者都要更新。

---

## 8. 版本管理

### 8.1 版本号规则

采用 SemVer 2.0.0：`MAJOR.MINOR.PATCH`，测试版加预发布后缀 `MAJOR.MINOR.PATCH-beta.N`。

- `MAJOR`：不兼容的大改（1.0 之前暂不承诺稳定 API）。
- `MINOR`：向后兼容的新功能。
- `PATCH`：向后兼容的修复。
- `beta.N`：beta 测试序号，仅用于 `beta` 分支的 Pre-release。

0.x 阶段特例：`0.x.0` 的 MINOR 可以包含破坏性变更，但必须在发布说明里明确写「不兼容变更」。1.0.0 之后严格执行 SemVer。

### 8.2 版本唯一来源

**`win/package.json` 的 `version` 是唯一来源。** `win/tauri.conf.json` 的 `version` 指向 `./package.json`，`win/Cargo.toml` 的版本不使用。

- Beta：`win/package.json` 写 `0.1.0-beta.1`，tag 为 `v0.1.0-beta.1`。
- Stable：`win/package.json` 写 `0.1.0`，tag 为 `v0.1.0`。
- `build.yml` 的 `plan` job 会校验 tag 与 `win/package.json` 完全一致，并检查 tag 所在提交属于 `origin/beta`（beta tag）或 `origin/main`（stable tag）；不一致直接失败。

`linux/package.json` 与 `mac/Info.plist` 也有版本号，但当前不参与 Windows 发布校验：`build.yml` 的 `plan` job 只读 `win/package.json`，不会因它们不一致失败。为了让未来适配少补账，建议在 minor 发布时顺手同步这两处；patch 发布不强制。将来恢复 macOS / Linux 发布时，再按各自平台要求单独加进 `plan` job 与 tag 校验。

### 8.3 Tag 格式

| 通道 | Tag 示例 | 来源分支 | 说明 |
| --- | --- | --- | --- |
| Dev build | 不打 tag | PR 分支 | 只做 Actions artifact，不创建 GitHub Release |
| Beta | `v0.1.0-beta.1` | `beta` | GitHub Pre-release，供测试；不进入 `releases/latest` |
| Stable | `v0.1.0` | `main` | 正式 Release，生成 `latest.json` 并标记 Latest |
| Hotfix | `v0.1.1` | `main` | 从上一稳定版修复；仍走 beta→main 发布 PR |
| 更新测试 | `v0.1.0+test.1` | `main` | 临时 Release，仅用于验证自动更新链路；SemVer 排序与 `v0.1.0` 相同，不改变正式版本顺序 |

规则：

- tag 一旦推送就不移动、不删除、不复用。
- Beta 序号从 1 递增：`beta.1`、`beta.2`；不要用无序号 `beta`。
- 预发布版本排序：`beta.1 < beta.2 < 正式版`。
- `+test.N` 只用于更新链路测试：`win/package.json` 与 tag 必须同时写成 `X.Y.Z+test.N`，发布后仍标记 Latest；测试完成后下一正式版本递增 patch，不要复用测试 tag。
- Beta tag 必须打在 `beta` 的提交上；Stable / Hotfix tag 必须打在 `main` 的提交上。
- Beta Release 必须勾选 **Pre-release**；`build.yml` 会自动加 `--prerelease`。

### 8.4 Beta → Stable 两段式发布

所有面向用户的代码改动都先进入 `beta`，发 `vX.Y.Z-beta.N` 测试；测试通过后，才把 `beta` 合入 `main` 并发正式版。Dev build 只是 PR/分支验证产物，不是发布通道。

| 通道 | 触发方式 | 来源 | 产物 | 给谁 |
| --- | --- | --- | --- | --- |
| Dev build（开发构建） | PR 改 `win/**`、`web/**` 时由 `build.yml` 构建；或手动触发 `dev-build.yml` | PR 分支 | GitHub Actions artifact：`Pudding.exe` + `SHA256SUMS` | 维护者与贡献者验证；不面向普通用户 |
| Beta（测试版） | 维护者手动打 `vX.Y.Z-beta.N` | `beta` | GitHub Pre-release：`Pudding.exe`、`.sig`、`latest.json`、`SHA256SUMS` | 愿意帮忙测试的用户 |
| Stable（正式版） | 维护者手动打 `vX.Y.Z` | `main` | GitHub Release：`Pudding.exe`、`.sig`、`latest.json`、`SHA256SUMS` | 所有用户 |

**Beta 红线**：必须 Pre-release。GitHub 的 `releases/latest` 会排除预发布；如果 Beta 被标成正式 Release，稳定用户的自动更新会收到 Beta。

**Stable 红线**：只从 `main` 的提交打 tag；`main` 只能由 `beta` 发布 PR 合入。不要用 `main` 直接修 bug 或跳过 beta 测试。

---

## 9. 发布流程

### 9.1 发布前

完整检查项见 [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md)。最低要求：

- 里程碑内所有 `release-blocker` 已关闭；
- `beta` 的 CI 全绿；
- `win/package.json` 版本已更新为本次 beta 或 stable 版本；
- `CHANGELOG.md` 与 `docs/release-notes/vX.Y.Z.md` 已写好（beta 可写 `vX.Y.Z-beta.N.md`，没有则回退到 `vX.Y.Z.md`）；
- 本地 `cd win && npm ci && npm run portable` 通过，并在干净 Windows 环境启动验证；
- 自动更新的签名私钥可用（`TAURI_SIGNING_PRIVATE_KEY` Secret 存在且未过期）。

### 9.2 Beta 发布步骤

Beta 是每个待测试版本的必经步骤，不再使用临时 `release/x.y` 分支。

```bash
# 1. 同步 beta
git switch beta
git pull --ff-only

# 2. 更新版本号（只改 win/package.json 与 win/package-lock.json；mac/linux 不参与本次发布）
#    例如 0.1.0-beta.1

# 3. 写发布说明（可选；没有则 build.yml 回退到 v0.1.0.md）
#    docs/release-notes/v0.1.0-beta.1.md

git add win/package.json win/package-lock.json docs/release-notes/v0.1.0-beta.1.md
git commit -m "chore(release): 0.1.0-beta.1"
git push origin beta
```

Beta tag 直接打在 `beta` 分支上：

```bash
git switch beta
git pull --ff-only
git tag -a v0.1.0-beta.1 -m "Pudding v0.1.0-beta.1"
git push origin v0.1.0-beta.1
```

如果 `beta.1` 之后还要修问题，继续在 `beta` 上提交，重复「commit → push → 打 `beta.N` tag」；不要在 `main` 上修 beta 问题。

发布后检查：

- Actions 的 `Build` workflow 成功，`publish` 生成的是 **Pre-release**；
- 资产包含 `Pudding.exe`、`Pudding.exe.sig`、`latest.json`、`SHA256SUMS`（没有签名私钥时不会有 `.sig` 和 `latest.json`，见 9.5）；
- 在一台干净 Windows 机器上下载并启动；
- 从上一个稳定版手动升级测试（Beta 不进入稳定通道，需手动下载覆盖）；
- 测试发现的问题继续在 `beta` 修，重新发下一个 `beta.N`。

### 9.3 正式版发布步骤

Beta 测试通过后，把 `beta` 的正式版本提交通过 **Merge commit** 合入 `main`，再从 `main` 打 tag。

```bash
# 1. 同步 beta
git switch beta
git pull --ff-only

# 2. 版本号改为正式版，例如 0.1.0（只改 win/package.json 与 win/package-lock.json）
# 3. 更新 CHANGELOG.md：把 [Unreleased] 整理为 [0.1.0] - 2026-12-01
# 4. 写 docs/release-notes/v0.1.0.md
# 5. 提交并推送 beta
git add win/package.json win/package-lock.json CHANGELOG.md docs/release-notes/v0.1.0.md
git commit -m "chore(release): 0.1.0"
git push origin beta
```

在 GitHub 开 PR：`beta` → `main`，标题 `chore(release): 0.1.0`，使用 **Merge commit** 合并。等待 `Main PR Guard / only-beta`、`PR Check / pr-check` 与 `Build / windows` 通过。

合并后从 `main` 打 tag：

```bash
git switch main
git pull --ff-only
git tag -a v0.1.0 -m "Pudding v0.1.0"
git push origin v0.1.0
```

发布后检查：

- Release 不是 Pre-release，且被 GitHub 标记为 Latest；
- `latest.json` 的 `version` 为 `0.1.0`，`url` 指向 `v0.1.0/Pudding.exe`；
- `SHA256SUMS` 可校验；
- 用上一稳定版测试自动更新：启动 → 检查更新 → 下载 → 自替换 → 重启后版本正确；
- 关闭 `v0.1.0` 里程碑，创建下一个里程碑；
- `beta` 继续作为下一版本的集成分支，不需要删除或重建。

### 9.4 Hotfix 发布步骤

Hotfix 仍走 beta 集成，不直接进 `main`。

```bash
# 从 beta 切出 hotfix 分支（如果 bug 只影响稳定版，也从 main 的对应 tag 参考修复）
git switch beta
git pull --ff-only
git switch -c hotfix/0.1.1

# 修复、提交
git add <修复文件>
git commit -m "fix(win): 修复更新后无法启动"

# 版本号改为 0.1.1，写 CHANGELOG 与 release-notes
git add win/package.json win/package-lock.json CHANGELOG.md docs/release-notes/v0.1.1.md
git commit -m "chore(release): 0.1.1"

git push -u origin hotfix/0.1.1
```

在 GitHub 开 PR：`hotfix/0.1.1` → `beta`，用 **Squash and merge** 合并；随后按 9.2 发 `v0.1.0-beta.N` 验证，或直接按 9.3 走 `beta` → `main` 的紧急发布 PR。Hotfix 也必须走完整检查清单，不能因为「急」跳过启动验证。

### 9.5 发布后回滚

- **刚发布的版本有严重问题**：不要删除 tag（已下载用户无法回退），而是在 `beta` 上修复并尽快发一个新的 patch 版本；正式版从 `main` 走发布 PR。
- **Release 资产损坏**：可以删除该 Release 的资产并重新上传同一 tag 的构建产物，但必须确认 `latest.json` 与签名匹配；更稳妥的做法仍是发新 patch。
- **自动更新把用户弄坏**：先把 `latest.json` 指向的 Release 标记为 Pre-release 或撤下，阻断新更新；再发修复版。不要修改已发布 tag 的代码。

### 9.6 自动更新与签名注意事项

当前更新链路：

- `win/tauri.conf.json` 的 `plugins.updater.endpoints` 指向 `https://github.com/weng5040/Pudding/releases/latest/download/latest.json`；
- `build.yml` 在有 `TAURI_SIGNING_PRIVATE_KEY` 时用 `npx tauri signer sign target/release/Pudding.exe` 生成 `.sig`，并生成 `latest.json`；
- 客户端用内置公钥验签，验签失败不会更新。

必须遵守：

1. **私钥只放 GitHub Secrets，绝不入库。** `signing/` 已在 `.gitignore`，备份放在离线加密介质；私钥丢失意味着现有用户无法再收到自动更新，只能手动重装。
2. **`latest.json` 的 URL 必须指向同版本 tag 的资产。** Beta 的 URL 是 `releases/download/v0.1.0-beta.1/Pudding.exe`，Stable 是 `releases/download/v0.1.0/Pudding.exe`；tag 与 `package.json` 不一致时 CI 会失败，不要绕过。
3. **Beta 必须 Pre-release。** `build.yml` 已按 `CHANNEL=beta` 自动加 `--prerelease`；不要手动改成正式 Release。
4. **Stable 必须 Latest。** `build.yml` 的 `CHANNEL=stable` 会加 `--latest`；beta 不能覆盖稳定通道。
5. **Dev build 不生成 `latest.json`。** 开发构建只上传 artifact，避免污染更新通道。
6. **签名失败不要发布。** 如果 Actions 日志出现「TAURI_SIGNING_PRIVATE_KEY 未设置，跳过签名」，该 Release 只能作为手动下载版，不能依赖自动更新；正式版必须重新跑一次带签名的构建。

---

## 10. CI/CD 与质量门禁

### 10.1 现有 workflow

| Workflow | 触发 | 做什么 |
| --- | --- | --- |
| `build.yml` | PR 改 `win/**`、`web/**`、workflow 本身；push `v*` tag；手动 | 校验 tag 通道与来源分支 → Windows 构建 `npm run portable` → 可选签名 → 上传 artifact；tag 时创建 Beta Pre-release 或 Stable Release |
| `pr-check.yml` | 所有 PR（无 paths 过滤） | 轻量检查：`win/package.json` 版本格式、`win/tauri.conf.json` 指针、关键文档存在；作为 `beta` 与 `main` 的 Required check |
| `main-pr-guard.yml` | PR 目标为 `main` | 只允许 `weng5040:beta` 来源的发布 PR；其他来源失败 |
| `cla.yml` | PR 打开/更新、评论 | CLA 机器人检查签名，写入 `cla-signatures` 分支 |

### 10.2 质量门禁

合并前必须满足：

- [ ] `pr-check.yml` 通过（所有 PR）。
- [ ] `main-pr-guard.yml` 通过（目标是 `main` 的 PR）。
- [ ] `build.yml` 的 Windows 构建通过（PR 涉及 `win/` 或 `web/` 时）。
- [ ] 没有新增编译警告（至少不增加）。
- [ ] 手动验证路径已记录在 PR 描述。
- [ ] 涉及 `mac/`、`linux/`、`site/` 的改动，作者已按 `docs/DEVELOPMENT.md` 跑过对应本地构建（这些目录当前没有 CI）。
- [ ] 涉及用户可见行为时，README / 设置说明 / 发布说明已同步。

### 10.3 Secrets 与权限

| Secret / 权限 | 用途 | 谁可以改 |
| --- | --- | --- |
| `TAURI_SIGNING_PRIVATE_KEY` | 生成更新签名 | 仅维护者 |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | 私钥口令（如有） | 仅维护者 |
| `GITHUB_TOKEN` | Actions 默认令牌，创建 Release | workflow 自动提供，权限最小化 |

`build.yml` 顶层已设 `permissions: contents: read`，`publish` job 单独声明 `contents: write`；保持这种最小权限结构，不要让整个 workflow 默认写权限。

### 10.4 建议补充的 workflow（按优先级）

1. **`pr-check.yml`（必做）**：所有 PR 触发，不设 `paths` 过滤；校验 `win/package.json` 的版本格式、`win/tauri.conf.json` 的 `version` 指向 `./package.json`、关键文档存在。把它的 `pr-check` job 设为 `beta` 与 `main` 的 Required check，解决 `build.yml` paths 过滤导致纯文档 PR 卡在 `Expected` 的问题。可直接使用交付包中的 `extras/pr-check.yml`。
2. **`main-pr-guard.yml`（必做）**：只允许 `beta` 来源的 PR 进入 `main`；见 `.github/workflows/main-pr-guard.yml`。
3. **`dev-build.yml`（可选）**：在 `beta` 有 `win/**`、`web/**` 变更时构建，也支持手动触发；只上传 artifact，不创建 Release。可直接使用交付包中的 `extras/dev-build.yml`。
4. **`release-check.yml`**：在 PR 中检查 `CHANGELOG.md` 是否更新、版本号是否被无意修改。
5. **`lint.yml`**：`cargo fmt --check`、`cargo clippy`（`win/`），以及 `node --check` 或 ESLint（`web/`、`linux/`）。
6. **Dependabot**：每月检查 npm / cargo 依赖，自动开 PR，走同一套 CI。

---

## 11. 文档体系

| 文件 | 读者 | 什么时候更新 |
| --- | --- | --- |
| `README.md` | 用户 | 功能、安装、构建方式、目录结构变化时 |
| `CONTRIBUTING.md` | 贡献者 | PR 流程、分支策略变化时 |
| `CODE_OF_CONDUCT.md` | 所有参与者 | 社区行为规范变化时 |
| `CLA.md` | 贡献者 / 法务 | 授权条款变化时（谨慎） |
| `CHANGELOG.md` | 用户 / 开发者 | 每次发布 |
| `docs/PROJECT_MANAGEMENT.md` | 维护者 | 流程变化时 |
| `docs/RELEASE_CHECKLIST.md` | 发布负责人 | 每次发布前对照；流程变化时更新 |
| `docs/release-notes/vX.Y.Z.md` | 用户 | 每次发布 |
| `docs/release-notes/TEMPLATE.md` | 发布负责人 | 发布说明结构变化时 |
| `SECURITY.md` | 安全研究者 | 报告渠道、支持版本变化时 |
| `.github/ISSUE_TEMPLATE/*` | 贡献者 | 需要收集新信息时 |
| `.github/pull_request_template.md` | 贡献者 | 审查重点变化时 |

架构决策（例如「为什么用 Tauri 而不是 Electron」「为什么单文件而不是安装包」）建议放 `docs/adr/NNNN-title.md`，一号一篇，写清背景、选项、决定、后果。不是强制，但比散落在 PR 评论里可追溯。

---

## 12. 安全、许可证与隐私

### 12.1 许可证

- 项目主许可证：**GPL-3.0**（见 `LICENSE`）。
- 这是 KeyCat 的衍生分支，必须保留原版权声明与许可证文本；`win/tauri.conf.json` 的 copyright 已包含 ElloboDK 与 weng5040。
- 新增第三方依赖必须兼容 GPL-3.0；引入前在 PR 中写明许可证。
- 如果本地保留 `reference/upstream-1.3.2-decompiled`，只作技术对照，不合并、不再分发为产品源码，也不推送到远端。

### 12.2 CLA

- 首次贡献必须签署 `CLA.md`；机器人会把签名写入 `cla-signatures` 分支。
- 仓库初始化：先建好 `cla-signatures` 分支并放 `signatures/cla.json`；该分支不存在时，`contributor-assistant` 不会自动创建，PR 的 CLA 检查会直接失败。
- CLA 允许维护者将贡献用于 GPL-3.0 以外的分发（包括闭源商业版）；贡献者保留版权。
- 机器人 allowlist：`weng5040`、`ElloboDK`、`dependabot[bot]`、`github-actions[bot]`。新增维护者时才改 allowlist，并在 PR 中说明。

### 12.3 隐私红线

- 只传按键 **按下/抬起** 事件，不记录按键内容、不记录输入文本、不截屏。
- 统计数据只保存次数、时长等聚合值；`stats.html` 展示的也是聚合值。
- 不新增遥测、不接入第三方统计 SDK；更新检查只请求 GitHub Releases 的 `latest.json`。
- 任何新增网络请求、日志字段、文件写入，PR 必须单独列出并说明用途。

### 12.4 漏洞报告

见 [SECURITY.md](../SECURITY.md)。优先使用 GitHub Security Advisories 的「Report a vulnerability」，不要在公开 Issue 里贴利用细节。

---

## 13. 迭代节奏

| 节奏 | 做什么 |
| --- | --- |
| 随到随审 | PR 在 1–3 个工作日内给出首次反馈；P0 当天处理；所有 PR 目标为 `beta` |
| 每周一次（15 分钟） | Issue triage：补标签、定优先级、分 milestone；关闭无效 Issue |
| 每 2–4 周 | 如果积攒了足够多用户可见改动，发一个 minor beta 系列；测试稳定后合并 `main` 发正式版 |
| 每个 milestone | 先在 `beta` 发 `vX.Y.Z-beta.1`，按测试结果迭代 `beta.2`、`beta.3`……至少一轮验证通过后，才走 `beta` → `main` 正式发布 |
| 随时 | P0 安全/崩溃问题走 hotfix 到 `beta`，按紧急程度决定是否先发 beta 验证，再合并 `main` |

版本支持策略：只维护最新一个 minor 的最新 patch；旧版本不再发修复。0.x 阶段不承诺长期支持（LTS）。

---

## 14. 落地步骤（按顺序执行）

1. **建标签与 CLA 分支**：按 5.2 在 GitHub Labels 中建好标签；从 `main` 新建 `cla-signatures` 分支，放入 `signatures/cla.json`，初始内容 `{"signedContributors":[]}`。
2. **建 beta 分支与保护**：从当前 `main` 创建 `beta`；按 4.4 给 `main` 和 `beta` 都加保护规则；`main` 的 Required check 增加 `PR Check / pr-check` 与 `Main PR Guard / only-beta`，`beta` 至少加 `PR Check / pr-check`。
3. **放模板与 CI**：把本交付包中的 `.github/ISSUE_TEMPLATE/bug.yml`、`config.yml`、`pull_request_template.md`、`CODEOWNERS` 复制到仓库对应位置；把 `extras/pr-check.yml` 复制为 `.github/workflows/pr-check.yml`；把 `extras/main-pr-guard.yml` 复制为 `.github/workflows/main-pr-guard.yml`；用仓库根目录的 `build.yml` 替换 `.github/workflows/build.yml`（已含 beta/stable 通道判断）。
4. **放文档**：把 `docs/PROJECT_MANAGEMENT.md`、`docs/RELEASE_CHECKLIST.md`、`docs/FORK_NOTES.md`、`docs/UPSTREAM_SYNC.md`、`docs/release-notes/TEMPLATE.md`、`README.md`、`CHANGELOG.md`、`SECURITY.md`、`CODE_OF_CONDUCT.md`、`CONTRIBUTING.md` 复制到仓库对应位置（`README.md` 修正过期分支说明并补贡献入口，`CONTRIBUTING.md` 已改为 beta→main 流程）。
5. **建 Project**：按 5.5 建看板，打开自动添加到 Inbox。
6. **建 milestone**：先建 `v0.1.0`，把当前计划内的 Issue 与 PR 挂进去；Issue 按优先级迁入。
7. **确认 Secrets**：检查 `TAURI_SIGNING_PRIVATE_KEY` 是否存在；在测试 tag 上验证签名链路。
8. **补 Dev build（可选）**：把 `extras/dev-build.yml` 复制为 `.github/workflows/dev-build.yml`，先跑手动触发，确认只出 artifact；PR 构建继续使用现有 `build.yml`。
9. **演练一次 beta**：在 `beta` 上把 `win/package.json` 改为 `0.1.0-beta.1`，写 `docs/release-notes/v0.1.0-beta.1.md`，提交后打 `v0.1.0-beta.1` tag；确认 GitHub Release 是 Pre-release，且不是 Latest。
10. **演练一次正式版**：确认 beta 测试通过后，把版本改为 `0.1.0`，从 `beta` 向 `main` 开 PR（`Main PR Guard / only-beta` 应通过），用 **Merge commit** 合并，再从 `main` 打 `v0.1.0` tag。
11. **核对 README**：确认「参与贡献」段落指向 `CONTRIBUTING.md` 与 `docs/PROJECT_MANAGEMENT.md`；本包自带的 `README.md` 已写好，可直接替换，也可只合并这一段。

---

## 附录 A：PR 标题示例

```text
feat(web): 增加键盘音效开关
fix(win): 修复更新后托盘图标消失
docs: 补充 Windows 11 安装说明
refactor(web): 把互动参数集中到 tuning.js
ci: 给 main 增加 dev build artifact
```

## 附录 B：发布常用命令速查

```bash
# 查看当前版本
node -p "require('./win/package.json').version"

# 查看最近 tag（build.yml 在 push tag 时会校验两者一致）
git describe --tags --abbrev=0

# 打 beta tag（在 beta 分支上）
git switch beta
git pull --ff-only
git tag -a v0.1.0-beta.1 -m "Pudding v0.1.0-beta.1"
git push origin v0.1.0-beta.1

# 打正式 tag（在 main 分支上，且已由 beta 发布 PR 合入）
git switch main
git pull --ff-only
git tag -a v0.1.0 -m "Pudding v0.1.0"
git push origin v0.1.0

# 查看远程分支
git branch -r
```

## 附录 C：相关文档

- [CONTRIBUTING.md](../CONTRIBUTING.md)：怎么提 PR、提到哪个分支
- [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md)：社区行为准则
- [CLA.md](../CLA.md)：贡献者许可协议
- [CHANGELOG.md](../CHANGELOG.md)：版本变更账本
- [SECURITY.md](../SECURITY.md)：漏洞报告流程
- [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md)：逐项发布检查
- [FORK_NOTES.md](FORK_NOTES.md)：Pudding 相对 KeyCat 的差异台账与标记规范
- [UPSTREAM_SYNC.md](UPSTREAM_SYNC.md)：KeyCat 新版本对比与选择性移植流程
- [GitHub Docs：受保护分支](https://docs.github.com/zh/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)
- [Semantic Versioning](https://semver.org/lang/zh-CN/)
