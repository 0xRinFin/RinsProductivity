use serde::Serialize;
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Manager, WindowEvent,
};

#[derive(Serialize)]
pub struct RunningApp {
    pub name: String,
    pub path: String,
}

mod commands {
    use super::RunningApp;
    use std::collections::HashSet;
    use std::fs;
    use std::process::Command;
    use sysinfo::{Pid, System};
    use tauri::{AppHandle, Manager};

    #[cfg(target_os = "windows")]
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, GetWindowThreadProcessId};

    const APP_DATA_FILE: &str = "cracked-roadmap-data.json";
    const APP_TRACKER_FILE: &str = "app-tracker.json";
    const STARTUP_REG_KEY: &str = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run";
    const STARTUP_VALUE_NAME: &str = "The Cracked Roadmap";

    fn app_data_dir(app: &AppHandle) -> Result<std::path::PathBuf, String> {
        let dir = app
            .path()
            .app_data_dir()
            .map_err(|error| format!("Unable to resolve app data directory: {error}"))?;
        fs::create_dir_all(&dir)
            .map_err(|error| format!("Unable to create app data directory: {error}"))?;
        Ok(dir)
    }

    fn app_data_path(app: &AppHandle) -> Result<std::path::PathBuf, String> {
        Ok(app_data_dir(app)?.join(APP_DATA_FILE))
    }

    fn app_tracker_path(app: &AppHandle) -> Result<std::path::PathBuf, String> {
        let dir = app_data_dir(app)?;
        Ok(dir.join(APP_TRACKER_FILE))
    }

    fn running_app_from_process(process: &sysinfo::Process) -> Option<RunningApp> {
        let name = process.name().to_string_lossy().into_owned();
        if name.is_empty() {
            return None;
        }
        let path = process
            .exe()
            .map(|exe| exe.to_string_lossy().into_owned())
            .unwrap_or_default();
        Some(RunningApp { name, path })
    }

    #[tauri::command]
    pub fn get_running_apps() -> Result<Vec<RunningApp>, String> {
        let sys = System::new_all();
        let mut seen = HashSet::new();
        let mut apps: Vec<RunningApp> = sys
            .processes()
            .values()
            .filter_map(|process| {
                let app = running_app_from_process(process)?;
                if !seen.insert(app.name.to_lowercase()) {
                    return None;
                }
                Some(app)
            })
            .collect();
        apps.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
        if apps.len() > 80 {
            apps.truncate(80);
        }
        Ok(apps)
    }

    #[cfg(target_os = "windows")]
    #[tauri::command]
    pub fn get_focused_app() -> Result<Option<RunningApp>, String> {
        let hwnd = unsafe { GetForegroundWindow() };
        if hwnd.is_null() {
            return Ok(None);
        }

        let mut process_id = 0u32;
        unsafe { GetWindowThreadProcessId(hwnd, &mut process_id) };
        if process_id == 0 {
            return Ok(None);
        }

        let sys = System::new_all();
        Ok(sys
            .process(Pid::from_u32(process_id))
            .and_then(running_app_from_process))
    }

    #[cfg(not(target_os = "windows"))]
    #[tauri::command]
    pub fn get_focused_app() -> Result<Option<RunningApp>, String> {
        Ok(None)
    }

    #[tauri::command]
    pub fn load_app_tracker_data(app: AppHandle) -> Result<String, String> {
        let path = app_tracker_path(&app)?;
        if !path.exists() {
            return Ok(String::new());
        }
        fs::read_to_string(path).map_err(|error| format!("Unable to read app tracker data: {error}"))
    }

    #[tauri::command]
    pub fn save_app_tracker_data(app: AppHandle, payload: String) -> Result<(), String> {
        serde_json::from_str::<serde_json::Value>(&payload)
            .map_err(|error| format!("App tracker data is not valid JSON: {error}"))?;
        let path = app_tracker_path(&app)?;
        fs::write(path, payload).map_err(|error| format!("Unable to save app tracker data: {error}"))
    }

    #[tauri::command]
    pub fn get_app_tracker_file_path(app: AppHandle) -> Result<String, String> {
        app_tracker_path(&app).map(|path| path.to_string_lossy().into_owned())
    }

    #[tauri::command]
    pub fn load_app_data(app: AppHandle) -> Result<String, String> {
        let path = app_data_path(&app)?;
        if !path.exists() {
            return Ok(String::new());
        }
        fs::read_to_string(path).map_err(|error| format!("Unable to read app data: {error}"))
    }

    #[tauri::command]
    pub fn save_app_data(app: AppHandle, payload: String) -> Result<(), String> {
        serde_json::from_str::<serde_json::Value>(&payload)
            .map_err(|error| format!("App data is not valid JSON: {error}"))?;
        let path = app_data_path(&app)?;
        fs::write(path, payload).map_err(|error| format!("Unable to save app data: {error}"))
    }

    #[tauri::command]
    pub fn get_app_data_file_path(app: AppHandle) -> Result<String, String> {
        app_data_path(&app).map(|path| path.to_string_lossy().into_owned())
    }

    #[cfg(target_os = "windows")]
    #[tauri::command]
    pub fn get_launch_on_startup() -> Result<bool, String> {
        let output = Command::new("reg")
            .args(["query", STARTUP_REG_KEY, "/v", STARTUP_VALUE_NAME])
            .output()
            .map_err(|error| format!("Unable to query startup setting: {error}"))?;

        Ok(output.status.success())
    }

    #[cfg(not(target_os = "windows"))]
    #[tauri::command]
    pub fn get_launch_on_startup() -> Result<bool, String> {
        Ok(false)
    }

    #[cfg(target_os = "windows")]
    #[tauri::command]
    pub fn set_launch_on_startup(enabled: bool) -> Result<(), String> {
        if enabled {
            let exe = std::env::current_exe()
                .map_err(|error| format!("Unable to resolve executable path: {error}"))?;
            let exe_arg = format!("\"{}\"", exe.to_string_lossy());
            let status = Command::new("reg")
                .args([
                    "add",
                    STARTUP_REG_KEY,
                    "/v",
                    STARTUP_VALUE_NAME,
                    "/t",
                    "REG_SZ",
                    "/d",
                    &exe_arg,
                    "/f",
                ])
                .status()
                .map_err(|error| format!("Unable to enable startup launch: {error}"))?;

            if status.success() {
                Ok(())
            } else {
                Err("Windows rejected the startup registry update.".into())
            }
        } else {
            let status = Command::new("reg")
                .args(["delete", STARTUP_REG_KEY, "/v", STARTUP_VALUE_NAME, "/f"])
                .status()
                .map_err(|error| format!("Unable to disable startup launch: {error}"))?;

            if status.success() {
                Ok(())
            } else {
                Err("Windows rejected removing the startup registry entry.".into())
            }
        }
    }

    #[cfg(not(target_os = "windows"))]
    #[tauri::command]
    pub fn set_launch_on_startup(_enabled: bool) -> Result<(), String> {
        Err("Launch on startup is only implemented for Windows right now.".into())
    }
}

fn show_main_window(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            commands::get_running_apps,
            commands::get_focused_app,
            commands::load_app_tracker_data,
            commands::save_app_tracker_data,
            commands::get_app_tracker_file_path,
            commands::load_app_data,
            commands::save_app_data,
            commands::get_app_data_file_path,
            commands::get_launch_on_startup,
            commands::set_launch_on_startup
        ])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            let show_item = MenuItem::with_id(app, "show", "Show", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let tray_menu = Menu::with_items(app, &[&show_item, &quit_item])?;
            let mut tray = TrayIconBuilder::with_id("main")
                .tooltip("The Cracked Roadmap")
                .menu(&tray_menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id().as_ref() {
                    "show" => show_main_window(app),
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| match event {
                    TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    }
                    | TrayIconEvent::DoubleClick {
                        button: MouseButton::Left,
                        ..
                    } => show_main_window(tray.app_handle()),
                    _ => {}
                });

            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }

            tray.build(app)?;
            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
