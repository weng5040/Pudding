# Fork 对比报告

这里存放 `tools/fork-sync/compare.mjs` 生成的 KeyCat 版本差异报告和基线快照。

- `keycat-vX.Y.Z-web.json`：某一版本上游 `web-readable/` 的文件哈希快照，不含源码内容。后缀 `-web` 表示范围只覆盖前端恢复源码，对照时 `--current` 也要指向对方的 `web-readable/`。
- `keycat-vX.Y.Z.md`：相对上一版本的新增 / 修改 / 删除文件列表，以及 Pudding 当前的 `PUDDING-FORK` 标记。

建议每次核对完上游版本后，把对应的报告和 `docs/FORK_NOTES.md` 的更新一起提交到 `beta`，方便以后回溯「当时为什么没有移植某个功能」。
