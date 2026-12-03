// PUDDING-FORK[F046] 全局显示/隐藏快捷键。
//
// 组合键的写法与 KeyCat 1.4.0 的 src-tauri/src/hotkey.rs 保持一致
// （Control / Alt / Shift / Super + 一个主键），这样以后从 mac / linux 端
// 或上游搬过来的配置可以直接用。注册走 tauri-plugin-global-shortcut。

use tauri::AppHandle;
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutState};

pub const DEFAULT_COMBO: &str = "Control+Alt+KeyK";

/// 允许的主键：KeyA..KeyZ、Digit0..Digit9、F1..F12。
fn key_ok(key: &str) -> bool {
    let bytes = key.as_bytes();
    if bytes.len() == 4 && key.starts_with("Key") {
        return bytes[3].is_ascii_uppercase();
    }
    if bytes.len() == 6 && key.starts_with("Digit") {
        return bytes[5].is_ascii_digit();
    }
    if let Some(number) = key.strip_prefix('F') {
        return number.len() <= 2
            && number.parse::<u8>().map(|n| (1..=12).contains(&n)).unwrap_or(false);
    }
    false
}

/// 把用户写的组合键整理成插件认识的顺序，顺便挡掉不支持的键。
pub fn normalize(combo: &str) -> Result<String, String> {
    let mut ctrl = false;
    let mut alt = false;
    let mut shift = false;
    let mut meta = false;
    let mut main: Option<&str> = None;
    for part in combo.split('+') {
        let part = part.trim();
        if part.is_empty() {
            continue;
        }
        match part {
            "Control" | "Ctrl" | "CommandOrControl" | "ControlOrCommand" => ctrl = true,
            "Alt" | "Option" => alt = true,
            "Shift" => shift = true,
            "Super" | "Meta" | "Command" | "Cmd" => meta = true,
            other => {
                if !key_ok(other) {
                    return Err(format!("不支持的按键：{other}"));
                }
                if main.is_some() {
                    return Err("快捷键里只能有一个主键".into());
                }
                main = Some(other);
            }
        }
    }
    let main = main.ok_or_else(|| "快捷键缺少主键".to_string())?;
    if !ctrl && !alt {
        return Err("快捷键至少要带 Control 或 Alt".into());
    }
    let mut out: Vec<&str> = Vec::new();
    if ctrl {
        out.push("Control");
    }
    if alt {
        out.push("Alt");
    }
    if shift {
        out.push("Shift");
    }
    if meta {
        out.push("Super");
    }
    out.push(main);
    Ok(out.join("+"))
}

/// 重新登记快捷键。`enabled == false` 时只把旧的注销掉。
pub fn apply(app: &AppHandle, enabled: bool, combo: &str) -> Result<(), String> {
    let manager = app.global_shortcut();
    // 先全部注销：改组合键时旧的一定要让出来，否则新键注册成功、旧键还在响应。
    let _ = manager.unregister_all();
    if !enabled {
        return Ok(());
    }
    let normalized = normalize(combo)?;
    let shortcut = normalized
        .parse::<Shortcut>()
        .map_err(|err| format!("{normalized} 不是有效的组合（{err}）"))?;
    manager
        .on_shortcut(shortcut, |app, _shortcut, event| {
            if event.state() != ShortcutState::Pressed {
                return;
            }
            crate::toggle_visible(app);
        })
        .map_err(|err| format!("注册 {normalized} 失败（{err}）"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_combo_normalizes() {
        assert_eq!(normalize(DEFAULT_COMBO).unwrap(), DEFAULT_COMBO);
    }

    #[test]
    fn modifiers_get_canonical_order() {
        assert_eq!(normalize("Alt+Ctrl+Shift+KeyJ").unwrap(), "Control+Alt+Shift+KeyJ");
        assert_eq!(normalize("Ctrl+Alt+Digit4").unwrap(), "Control+Alt+Digit4");
        assert_eq!(normalize("Cmd+Option+F5").unwrap(), "Alt+Super+F5");
    }

    #[test]
    fn rejects_bare_key_and_bad_keys() {
        assert!(normalize("KeyK").is_err());
        assert!(normalize("Ctrl+KeyKK").is_err());
        assert!(normalize("Ctrl+F13").is_err());
        assert!(normalize("Ctrl+Escape").is_err());
        assert!(normalize("Ctrl+KeyA+KeyB").is_err());
        assert!(normalize("Ctrl").is_err());
    }

    #[test]
    fn accepts_function_keys() {
        for n in 1..=12 {
            assert!(normalize(&format!("Ctrl+F{n}")).is_ok(), "F{n} should be accepted");
        }
    }
}
