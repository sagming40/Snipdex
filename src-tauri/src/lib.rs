mod db;

use tauri::Manager;

// 화면에서 invoke('greet', { name })로 부르는 명령
#[tauri::command]
fn greet(name: &str) -> Result<String, String> {
    let name = name.trim();
    // Err는 JS 쪽에서 Promise reject로 받는다
    if name.is_empty() {
        return Err("이름이 비어 있어".into());
    }
    Ok(format!("Rust가 받았어: {name}"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            let dir = app.path().app_data_dir()?;
            // setup은 async가 아니라서 여기서 기다린다
            let pool = tauri::async_runtime::block_on(db::open(&dir))?;
            app.manage(pool);
            Ok(())
        })
        // 화면에서 부를 수 있는 명령 목록 (axum의 route 등록 자리)
        .invoke_handler(tauri::generate_handler![greet])
        .run(tauri::generate_context!())
        .expect("error while building tauri application");
}
