#[tauri::command]
fn gerar_previa(item: diario_pgd::Atividade) -> Result<String, String> {
    diario_pgd::preparar(&item)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![gerar_previa])
        .run(tauri::generate_context!())
        .expect("Falha ao iniciar o Diário PGD");
}
