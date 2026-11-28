; Tauri NSIS 安装钩子（bundle.windows.nsis.installerHooks）。
;
; Pudding 按 perMachine 装进 Program Files，只有管理员能改这个目录；
; 「以管理员身份运行」靠一个登录计划任务启动（见 win/src/autostart.rs），
; 它不在安装包里，所以卸载时要在这里删掉，免得留下一个指向已删程序的计划任务。
;
; 安装和升级走 Tauri 默认流程，不需要额外的迁移钩子。

!macro NSIS_HOOK_PREINSTALL
!macroend

!macro NSIS_HOOK_POSTINSTALL
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  ${If} $UpdateMode <> 1
    ReadEnvStr $R9 USERNAME
    nsExec::Exec 'schtasks /Delete /F /TN "Pudding ($R9)"'
    Pop $R9
  ${EndIf}
!macroend
