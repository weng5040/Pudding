# Pudding vX.Y.Z

> 发布日期：YYYY-MM-DD
> 通道：Beta（Pre-release）/ Stable
> 对应 tag：`vX.Y.Z-beta.N` / `vX.Y.Z`

## 新增

- 

## 改进

- 

## 修复

- 

## 不兼容变更

- 无。（如有，请写清受影响的行为、配置或数据，以及升级建议。）

## 已知问题

- 无。（如有，请写清规避方式。）

## 下载与校验

- `Pudding.exe`：Windows 单文件绿色版，下载后直接运行。
- `Pudding.exe.sig`：自动更新签名文件，普通用户无需手动使用。
- `latest.json`：自动更新清单。
- `SHA256SUMS`：校验和。可在 PowerShell 中执行：

```powershell
Get-FileHash .\Pudding.exe -Algorithm SHA256
```

将输出与 `SHA256SUMS` 中的值比对。

## 升级说明

- 从旧版本升级：退出 Pudding，用新版 `Pudding.exe` 覆盖旧文件即可；配置保存在 `%APPDATA%\com.weng5040.pudding\`，不会丢失。
- 自动更新：程序会读取 `latest.json` 并验签；验签失败不会替换。
- 遇到问题请附版本号、Windows 版本和复现步骤提交 Issue。
