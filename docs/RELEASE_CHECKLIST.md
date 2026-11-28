# Pudding 发布检查清单

> 用法：每次发布复制一份到 Issue 或 Release 草稿中逐项勾选。任何一项不通过，不进入下一阶段。
> 相关文档：[项目管理手册](PROJECT_MANAGEMENT.md)、[CHANGELOG.md](../CHANGELOG.md)、[CONTRIBUTING.md](../CONTRIBUTING.md)
>
> 发布流程：所有面向用户的代码改动先从 `beta` 发 `vX.Y.Z-beta.N` Pre-release 测试；测试通过后，`beta` 通过发布 PR 合入 `main`，再从 `main` 发正式版。

---

## 0. 发布信息

| 项目 | 内容 |
| --- | --- |
| 版本号 | `vX.Y.Z-beta.N` / `vX.Y.Z` / `vX.Y.Z+test.N` |
| 发布类型 | Beta / Stable / Hotfix / 更新测试 |
| 发布日期 | YYYY-MM-DD |
| 发布负责人 | @ |
| 对应里程碑 | `vX.Y.Z` |
| 关联 PR / Issue | # |
| 来源分支 | `beta`（Beta）/ `main`（Stable、Hotfix、更新测试） |

---

## 1. 发布前（代码与文档）

### 1.1 分支与范围

- [ ] 里程碑内所有 `release-blocker` Issue 已关闭。
- [ ] 本次要发布的 PR 已全部合并到 `beta`，没有遗漏的 Draft PR。
- [ ] `beta` 的 CI 全绿（`PR Check` + `Build / windows`）。
- [ ] `main` 上没有未审查的直接提交；`main` 只接受 `beta` 的发布 PR。
- [ ] 没有把本地 `reference/upstream-1.3.2-decompiled` 参考目录/分支的内容合入产品分支（如本地保留）。

### 1.2 版本号

- [ ] `win/package.json` 的 `version` 已改为目标版本（唯一来源）：Beta 用 `0.1.0-beta.1`，Stable 用 `0.1.0`。
- [ ] `win/package-lock.json` 的根版本与 `win/package.json` 一致。
- [ ] `win/tauri.conf.json` 仍为 `"version": "./package.json"`，没有写死版本。
- [ ] `win/Cargo.toml` 的 `version` 仍未参与应用版本（当前为 `0.0.0` 占位，注释说明由 `tauri.conf.json` 从 `package.json` 读取）。
- [ ] 目标 tag 与 `win/package.json` 完全一致：`v` + version。
- [ ] `linux/package.json` 与 `mac/Info.plist` 不参与本次 Windows 发布校验；如本次是 minor 发布，可顺手同步版本（patch 不强制）。

### 1.3 变更日志与发布说明

- [ ] `CHANGELOG.md` 的 `[Unreleased]` 已整理为 `[X.Y.Z] - YYYY-MM-DD`；Beta 阶段可先写 `[X.Y.Z-beta.N]`，正式版合并时改为 `[X.Y.Z]`。
- [ ] `docs/release-notes/vX.Y.Z.md` 已创建；Beta 可以用 `docs/release-notes/vX.Y.Z-beta.N.md`，没有时 `build.yml` 回退到 `vX.Y.Z.md`。
- [ ] 发布说明写清：新增、改进、修复、已知问题。
- [ ] 发布说明里写明了不兼容变更（如有）。
- [ ] 发布说明里的下载文件名与实际产物一致：`Pudding.exe`、`latest.json`、`SHA256SUMS`。
- [ ] README / 设置说明 / FAQ 中受本次改动影响的内容已更新。

### 1.4 本地构建与冒烟测试

在 Windows 机器上：

```powershell
cd win
npm ci
npm run portable
```

- [ ] 构建成功，产物为 `win/target/release/Pudding.exe`。
- [ ] 双击启动，猫正常显示，托盘/菜单可用。
- [ ] 打字时伸爪、鼠标移动时追鼠标、摸头呼噜等核心交互正常。
- [ ] 打开设置页，修改一项设置，关闭再打开设置，确认不卡死且设置保留。
- [ ] 检查配置文件路径为 `%APPDATA%\com.weng5040.pudding\`。
- [ ] 多显示器 / 不同 DPI 下位置正常（至少在一个副屏上试一次）。
- [ ] 退出程序后没有残留进程。

### 1.5 签名与更新链路

- [ ] GitHub Secrets 中存在 `TAURI_SIGNING_PRIVATE_KEY`（如私钥有口令，另有 `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`）。
- [ ] 私钥备份在离线加密介质中，且不是仓库里的 `signing/` 目录。
- [ ] 本地或 Actions 能生成 `Pudding.exe.sig`。
- [ ] 用上一稳定版测试更新检查时，能正确读取 `latest.json` 并验签。

---

## 2. Beta 发布（每个待测试版本都要走）

### 2.1 打 tag 前

- [ ] 已在 `beta` 上完成第 1 节全部检查。
- [ ] 版本号与发布说明已提交到 `beta`，没有合入 `main`。
- [ ] Beta 版本号形如 `0.1.0-beta.1`，序号递增，不复用旧 tag。
- [ ] `docs/release-notes/v0.1.0-beta.1.md` 已提交（可选；没有则回退到 `v0.1.0.md`）。
- [ ] `beta` 的 CI 全绿。

### 2.2 打 tag 与推送

```bash
git switch beta
git pull --ff-only
git tag -a v0.1.0-beta.1 -m "Pudding v0.1.0-beta.1"
git push origin v0.1.0-beta.1
```

- [ ] tag 推送成功。
- [ ] `Build` workflow 的 `plan` job 校验通过：tag 是 beta 格式、commit 属于 `origin/beta`、tag 与 `win/package.json` 一致。
- [ ] `windows` job 构建成功。
- [ ] `publish` job 成功创建/更新 GitHub Release，并自动标记 `Pre-release`。

### 2.3 Release 页面检查

- [ ] Release 标题与 tag 正确。
- [ ] **是 `Pre-release`，且不是 Latest**（关键：否则稳定用户会收到 Beta）。
- [ ] 资产包含 `Pudding.exe`。
- [ ] 资产包含 `Pudding.exe.sig`（签名链路正常时）。
- [ ] 资产包含 `latest.json`，且 `version` 为 `0.1.0-beta.1`。
- [ ] 资产包含 `SHA256SUMS`。
- [ ] 下载 `Pudding.exe`，在干净 Windows 环境启动成功。
- [ ] 从上一稳定版手动覆盖升级，启动后版本显示正确。

### 2.4 Beta 观察与迭代

- [ ] 收集 1–7 天反馈，记录在 milestone 或置顶 Issue。
- [ ] P0/P1 问题在 `beta` 上修复，递增 `beta.N` 重新发布并复测。
- [ ] 没有未处理的 `release-blocker`。
- [ ] 决定进入正式版前，至少有一轮完整回归通过。

---

## 3. 正式版发布

### 3.1 发起 `beta → main` 发布 PR 前

- [ ] Beta 测试通过，观察期内没有阻塞问题。
- [ ] 版本号改为正式版（例如 `0.1.0`），只改 `win/package.json` 与 `win/package-lock.json`；`linux/package.json` 与 `mac/Info.plist` 不参与本次发布。
- [ ] `CHANGELOG.md` 已有 `[0.1.0] - YYYY-MM-DD`。
- [ ] `docs/release-notes/v0.1.0.md` 已提交。
- [ ] 上述提交已推送到 `beta`，`beta` CI 全绿。
- [ ] 工作区干净，没有未提交改动。

### 3.2 开 `beta → main` 发布 PR

- [ ] PR 来源是 `beta`，目标是 `main`，标题为 `chore(release): 0.1.0`。
- [ ] `Main PR Guard / only-beta` 通过。
- [ ] `PR Check / pr-check` 通过。
- [ ] `Build / windows` 通过。
- [ ] 使用 **Merge commit** 合并，不要 squash（保留 beta 的提交历史与发布边界）。

### 3.3 打 tag 与推送

```bash
git switch main
git pull --ff-only
git tag -a v0.1.0 -m "Pudding v0.1.0"
git push origin v0.1.0
```

- [ ] tag 推送成功。
- [ ] `plan` job 校验通过：tag 是 stable 格式、commit 属于 `origin/main`、tag 与 `win/package.json` 一致。
- [ ] `windows` job 构建成功。
- [ ] `publish` job 成功创建/更新 GitHub Release。

### 3.4 Release 页面检查

- [ ] Release **不是** Pre-release，且被标记为 Latest。
- [ ] 资产包含 `Pudding.exe`、`Pudding.exe.sig`、`latest.json`、`SHA256SUMS`。
- [ ] `latest.json` 的 `version` 为 `0.1.0`。
- [ ] `latest.json` 的 `platforms.windows-x86_64.url` 指向 `.../releases/download/v0.1.0/Pudding.exe`。
- [ ] `SHA256SUMS` 中的哈希与下载文件一致。
- [ ] 在干净 Windows 环境启动成功。
- [ ] 用上一稳定版完成一次自动更新：检查更新 → 下载 → 自替换 → 重启 → 版本正确。
- [ ] 自动更新后配置文件仍在 `%APPDATA%\com.weng5040.pudding\`，设置未丢失。

### 3.5 发布后收尾

- [ ] 关闭 `vX.Y.Z` 里程碑。
- [ ] 未完成 Issue 移到下一个里程碑或退回 backlog。
- [ ] 创建下一个里程碑（例如 `v0.2.0`）。
- [ ] 删除已合并的临时分支（`feat/*`、`fix/*`、`hotfix/*`）。
- [ ] `beta` 继续作为下一版本的集成分支，不需要删除或重建。
- [ ] 在 README / Release 说明中更新下载链接（如需要）。
- [ ] 在项目公告渠道发布更新说明（如有）。

---

## 4. Hotfix 发布

- [ ] 从 `beta` 切出：`git switch beta && git pull --ff-only && git switch -c hotfix/0.1.1`。
- [ ] 只包含修复本身，不夹带新功能。
- [ ] 版本号改为 `0.1.1`，`CHANGELOG.md` 增加 `[0.1.1] - YYYY-MM-DD`。
- [ ] `docs/release-notes/v0.1.1.md` 已写，说明修复内容与影响范围。
- [ ] 完成第 1.4 节冒烟测试。
- [ ] 通过 PR 合入 `beta`，用 **Squash and merge**。
- [ ] 按 2.1–2.4 发一个 `v0.1.1-beta.N` 验证，或确认修复足够小后直接按 3.1–3.4 走 `beta → main` 紧急发布。
- [ ] 正式版从 `main` 打 `v0.1.1` tag，Release 不是 Pre-release。
- [ ] 用上一版本测试自动更新。

---

## 4A. 更新链路测试版本（临时）

- [ ] 仅在需要验证自动更新下载、替换、重启时使用，不夹带无关注释。
- [ ] `win/package.json` 与 tag 使用 `X.Y.Z+test.N`，例如 `0.0.6+test.1`；不要写成 `0.0.6p1`（不符合 SemVer）。
- [ ] 从 `beta` 合入 `main`，打 tag 后 Release 仍标记 Latest，供旧版本读取 `latest.json`。
- [ ] 测试完成后下一正式版本递增 patch；不要删除或复用测试 tag。
- [ ] 记录旧版本、下载结果、替换结果和重启后的版本号。

---

## 5. 失败与回滚检查

- [ ] 如果构建失败：不发布、不移动或删除已推送的 tag；修复后递增 patch 版本重新发版。
- [ ] 如果签名失败：不发布正式版；检查 Secret 与私钥口令后重跑。
- [ ] 如果 Release 资产缺失：在同一 tag 上重新上传前，确认 `latest.json` 与 `.sig` 匹配。
- [ ] 如果发布后出现 P0 问题：在 `beta` 修复并尽快发新 patch，不删除旧 tag。
- [ ] 如果需要阻断自动更新：把有问题的 Release 标记为 Pre-release 或撤下资产，再发修复版。

---

## 6. 发布记录模板

```markdown
## vX.Y.Z（YYYY-MM-DD）

- 通道：Stable / Beta / Hotfix
- 负责人：@
- 里程碑：vX.Y.Z
- 主要变更：
  - feat: ...
  - fix: ...
- 已知问题：
  - ...
- 验证：
  - [x] Windows 10/11 干净环境启动
  - [x] 从 vX.Y.(Z-1) 自动更新
  - [x] SHA256 校验
- Release 链接：https://github.com/weng5040/Pudding/releases/tag/vX.Y.Z
```
