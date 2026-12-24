use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

const MAX_READ_BYTES: u64 = 16 * 1024 * 1024;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RubricBreakdown {
    pub specific: u32,
    pub distinct: u32,
    pub detail: u32,
    pub timing: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SessionAnswers {
    pub what: String,
    pub who: String,
    pub stuck: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SessionEntry {
    pub id: String,
    pub created_at: u64,
    pub card_id: String,
    pub card_label: String,
    pub source: String,
    pub seat: u32,
    pub look_ms: u64,
    pub since_dark_ms: u64,
    pub fullscreen: bool,
    pub rubric: u32,
    pub pass: bool,
    pub parts: RubricBreakdown,
    pub answers: SessionAnswers,
}

fn log_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to resolve app data dir: {e}"))?;
    fs::create_dir_all(&dir).map_err(|e| format!("Failed to create app data dir: {e}"))?;
    Ok(dir.join("sessions.json"))
}

fn read_sessions_file(path: &PathBuf) -> Result<Vec<SessionEntry>, String> {
    if !path.exists() {
        return Ok(Vec::new());
    }
    let raw = fs::read_to_string(path).map_err(|e| format!("Failed to read session log: {e}"))?;
    if raw.trim().is_empty() {
        return Ok(Vec::new());
    }
    serde_json::from_str::<Vec<SessionEntry>>(&raw)
        .map_err(|e| format!("Failed to parse session log: {e}"))
}

fn write_sessions_file(path: &PathBuf, items: &[SessionEntry]) -> Result<(), String> {
    let tmp = path.with_extension("json.tmp");
    let json = serde_json::to_string_pretty(items)
        .map_err(|e| format!("Failed to serialize session log: {e}"))?;
    fs::write(&tmp, json).map_err(|e| format!("Failed to write temp session log: {e}"))?;
    fs::rename(&tmp, path).map_err(|e| format!("Failed to replace session log: {e}"))?;
    Ok(())
}

#[tauri::command]
fn load_session_log(app: AppHandle) -> Result<Vec<SessionEntry>, String> {
    let path = log_path(&app)?;
    read_sessions_file(&path)
}

#[tauri::command]
fn append_session_log(app: AppHandle, entry: SessionEntry) -> Result<Vec<SessionEntry>, String> {
    let path = log_path(&app)?;
    let mut items = read_sessions_file(&path)?;
    items.insert(0, entry);
    write_sessions_file(&path, &items)?;
    Ok(items)
}

#[tauri::command]
fn clear_session_log(app: AppHandle) -> Result<(), String> {
    let path = log_path(&app)?;
    write_sessions_file(&path, &[])
}

#[tauri::command]
fn export_text_file(path: String, contents: String) -> Result<(), String> {
    fs::write(&path, contents).map_err(|e| format!("Failed to write export file: {e}"))
}

#[tauri::command]
fn read_local_file_bytes(path: String) -> Result<Vec<u8>, String> {
    let meta = fs::metadata(&path).map_err(|e| format!("Failed to inspect file: {e}"))?;
    if meta.len() > MAX_READ_BYTES {
        return Err("Selected file exceeds the 16 MB desktop read limit.".to_string());
    }
    fs::read(&path).map_err(|e| format!("Failed to read file: {e}"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            load_session_log,
            append_session_log,
            clear_session_log,
            export_text_file,
            read_local_file_bytes
        ])
        .run(tauri::generate_context!())
        .expect("error while running GLANCARA desktop application");
}
