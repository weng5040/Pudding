Closes #

> PR 默认目标分支是 `beta`。`main` 只接受由 `beta` 发起的发布 PR，其他来源会被 `Main PR Guard` 拦下。

## 改动类型

- [ ] `feat` 新功能
- [ ] `fix` Bug 修复
- [ ] `docs` 文档
- [ ] `refactor` 重构（不改变行为）
- [ ] `perf` 性能优化
- [ ] `build` / `ci` 构建或 CI
- [ ] `chore` 杂项

## 改了什么

<!-- 一两句话说明改动内容；如果是 UI 改动，附截图或 GIF。 -->

## 为什么

<!-- 关联的 Issue、使用场景、或要解决的问题。 -->

## 验证

<!-- 写清你实际跑过的命令和手动测试步骤，不要只写“已测试”。 -->

- [ ] `cd win && npm ci && npm run portable` 通过（涉及 `win/` 或 `web/`）
- [ ] `sh mac/build.sh` 通过（涉及 `mac/`）
- [ ] `cd linux && npm ci && npm run check && npm start` 通过（涉及 `linux/`）
- [ ] `node tools/site/build.js` 通过（涉及 `site/`）
- [ ] 在 Windows 上手动启动验证核心交互
- [ ] 截图 / 录屏已附（UI 改动）

## 约束检查

- [ ] 没有记录按键内容或新增遥测；如新增网络请求/日志字段，已在下方说明。
- [ ] 与上游 KeyCat 的差异已登记到 `docs/FORK_NOTES.md`；本地修改处已加 `PUDDING-FORK[Fxxx]` 标记（没有差异可勾选此项并注明）。
- [ ] 若涉及上游同步，已用 `tools/fork-sync/compare.mjs` 生成 `docs/fork-reports/keycat-vX.Y.Z.md`，并在下方写清移植/暂不移植的决定。
- [ ] 三端菜单、设置键名、默认值、`cat.options` 接口保持同名（涉及设置项时）。
- [ ] 可调参数仍只在 `web/tuning.js` 定义。
- [ ] `web/life.js` 新字段已加入 `DAY_FIELDS`（涉及记忆数据时）。
- [ ] 没有把 `reference/`、`signing/`、`snaps/` 的内容提交进仓库。
- [ ] 没有无关的格式化 / 重命名混入本 PR。

## 额外说明

<!-- 新依赖、许可证、隐私影响、已知限制、需要维护者注意的地方。 -->
