use rusqlite::{Connection, params};
use serde::{Deserialize, Serialize};
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::Manager;

#[derive(Deserialize, Serialize, Debug)]
struct Registro {
    id: Option<i64>,
    #[serde(flatten)]
    item: diario_pgd::Atividade,
    impedimento: String,
    sistema: String,
    resumo: String,
    principal: String,
    lancado: bool,
}

type Res<T> = Result<T, String>;
fn erro(e: impl std::fmt::Display) -> String {
    e.to_string()
}

fn banco(app: &tauri::AppHandle) -> Res<Connection> {
    let pasta = app.path().app_local_data_dir().map_err(erro)?;
    std::fs::create_dir_all(&pasta).map_err(erro)?;
    let db = Connection::open(pasta.join("diario.sqlite")).map_err(erro)?;
    iniciar(&db)?;
    Ok(db)
}
fn iniciar(db: &Connection) -> Res<()> {
    db.execute_batch("CREATE TABLE IF NOT EXISTS atividades(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        data TEXT NOT NULL CHECK(length(data)=10 AND date(data,'+0 days') IS data),
        entrega TEXT NOT NULL, descricao TEXT NOT NULL, referencias TEXT NOT NULL, impedimento TEXT NOT NULL);").map_err(erro)?;
    let tx = db.unchecked_transaction().map_err(erro)?;
    if tx
        .query_row("PRAGMA user_version", [], |r| r.get::<_, i64>(0))
        .map_err(erro)?
        == 0
    {
        tx.execute_batch(include_str!("sgd.sql")).map_err(erro)?;
    }
    tx.commit().map_err(erro)
}

fn ler(db: &Connection) -> Res<Vec<Registro>> {
    let mut stmt=db.prepare("SELECT id,data,entrega,descricao,referencias,impedimento,sistema,resumo,principal,lancado FROM atividades ORDER BY data DESC,id DESC").map_err(erro)?;
    let mut rows = stmt.query([]).map_err(erro)?;
    let mut lista = vec![];
    while let Some(r) = rows.next().map_err(erro)? {
        lista.push(Registro {
            id: r.get(0).map_err(erro)?,
            item: diario_pgd::Atividade {
                data: r.get(1).map_err(erro)?,
                entrega: r.get(2).map_err(erro)?,
                descricao: r.get(3).map_err(erro)?,
                referencias: serde_json::from_str(&r.get::<_, String>(4).map_err(erro)?)
                    .map_err(erro)?,
            },
            impedimento: r.get(5).map_err(erro)?,
            sistema: r.get(6).map_err(erro)?,
            resumo: r.get(7).map_err(erro)?,
            principal: r.get(8).map_err(erro)?,
            lancado: r.get(9).map_err(erro)?,
        });
    }
    Ok(lista)
}
fn gravar(db: &Connection, registro: Registro) -> Res<()> {
    let a = registro.item;
    diario_pgd::preparar(&a)?;
    if a.entrega.trim().is_empty() {
        return Err("Informe a entrega do plano.".into());
    }
    if registro.sistema.trim().is_empty() || registro.resumo.trim().is_empty() {
        return Err("Informe sistema e resumo.".into());
    }
    use diario_pgd::Referencia::*;
    for r in &a.referencias {
        let valor = match r {
            Chamado(v) | Processo(v) | GitLab(v) => v.trim(),
        };
        if valor.is_empty() {
            return Err("Preencha ou remova o comprovante vazio.".into());
        }
        if matches!(r, GitLab(_))
            && !tauri::Url::parse(valor)
                .is_ok_and(|u| matches!(u.scheme(), "https" | "http") && u.has_host())
        {
            return Err("Informe o link completo do GitLab.".into());
        }
    }
    let refs = serde_json::to_string(&a.referencias).map_err(erro)?;
    let sql = if registro.id.is_some() {
        "UPDATE atividades SET data=?1,entrega=?2,descricao=?3,referencias=?4,impedimento=?5,sistema=?7,resumo=?8,principal=?9,lancado=?10 WHERE id=?6"
    } else {
        "INSERT INTO atividades(data,entrega,descricao,referencias,impedimento,id,sistema,resumo,principal,lancado) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)"
    };
    if db
        .execute(
            sql,
            params![
                a.data,
                a.entrega.trim(),
                a.descricao.trim(),
                refs,
                registro.impedimento.trim(),
                registro.id,
                registro.sistema.trim(),
                registro.resumo.trim(),
                registro.principal.trim(),
                registro.lancado
            ],
        )
        .map_err(erro)?
        == 0
    {
        return Err("Atividade não encontrada. Reabra o diário.".into());
    }
    Ok(())
}
#[tauri::command]
fn marcar(app: tauri::AppHandle, id: i64, lancado: bool) -> Res<()> {
    if banco(&app)?
        .execute(
            "UPDATE atividades SET lancado=? WHERE id=?",
            params![lancado, id],
        )
        .map_err(erro)?
        != 1
    {
        return Err("Atividade não encontrada.".into());
    }
    Ok(())
}
#[tauri::command]
fn listar(app: tauri::AppHandle) -> Res<Vec<Registro>> {
    ler(&banco(&app)?)
}
#[tauri::command]
fn salvar(app: tauri::AppHandle, registro: Registro) -> Res<()> {
    gravar(&banco(&app)?, registro)
}
#[tauri::command]
fn excluir(app: tauri::AppHandle, id: i64) -> Res<()> {
    banco(&app)?
        .execute("DELETE FROM atividades WHERE id=?", [id])
        .map_err(erro)?;
    Ok(())
}
#[tauri::command]
fn backup(app: tauri::AppHandle) -> Res<String> {
    let pasta = app.path().document_dir().map_err(erro)?.join("Diário PGD");
    std::fs::create_dir_all(&pasta).map_err(erro)?;
    let instante = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(erro)?
        .as_millis();
    let nome = pasta
        .join(format!("diario-{instante}.sqlite"))
        .display()
        .to_string();
    banco(&app)?
        .execute("VACUUM INTO ?1", [&nome])
        .map_err(erro)?;
    Ok(nome)
}
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            marcar, listar, salvar, excluir, backup
        ])
        .run(tauri::generate_context!())
        .expect("Falha ao iniciar o Diário PGD");
}

#[cfg(test)]
mod tests {
    use super::*;
    fn exemplo() -> Registro {
        serde_json::from_str(r#"{"sistema":"Portal","resumo":"Ajuste","principal":"GLPI#0012","lancado":false,"id":null,"data":"2026-12-31","entrega":" Portal ","descricao":"Corrigi o filtro","referencias":[{"Chamado":"0012"},{"GitLab":"https://gitlab.example.org/p"}],"impedimento":"Aguardando retorno"}"#).unwrap()
    }
    #[test]
    fn migracao() {
        let db = Connection::open_in_memory().unwrap();
        db.execute_batch("CREATE TABLE atividades(id INTEGER PRIMARY KEY,data TEXT,entrega TEXT,descricao TEXT,referencias TEXT,impedimento TEXT);INSERT INTO atividades VALUES(9,'2026-12-01','Portal','Teste','[]','');").unwrap();
        iniciar(&db).unwrap();
        iniciar(&db).unwrap();
        let r = ler(&db).unwrap().remove(0);
        assert_eq!(r.sistema, "Portal");
        assert!(!r.lancado);
        assert_eq!(r.resumo, "Teste");
    }
    #[test]
    fn ciclo() {
        let db = Connection::open_in_memory().unwrap();
        iniciar(&db).unwrap();
        gravar(&db, exemplo()).unwrap();
        let mut item = ler(&db).unwrap().remove(0);
        assert_eq!(item.item.entrega, "Portal");
        assert_eq!(
            serde_json::to_value(&item).unwrap()["referencias"][0]["Chamado"],
            "0012"
        );
        item.item.data = "2027-01-01".into();
        gravar(&db, item).unwrap();
        let lista = ler(&db).unwrap();
        assert_eq!(lista.len(), 1);
        assert_eq!(lista[0].item.data, "2027-01-01");
        let mut invalido = exemplo();
        invalido.item.data = "2026-02-29".into();
        assert!(gravar(&db, invalido).is_err());
    }
    #[test]
    fn backup_independente() {
        let db = Connection::open_in_memory().unwrap();
        iniciar(&db).unwrap();
        gravar(&db, exemplo()).unwrap();
        let nome = std::env::temp_dir().join(format!(
            "teste-diario-{}.sqlite",
            SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        db.execute("VACUUM INTO ?1", [nome.to_str().unwrap()])
            .unwrap();
        db.execute("DELETE FROM atividades WHERE id=?", [1])
            .unwrap();
        assert!(ler(&db).unwrap().is_empty());
        let copia = Connection::open(&nome).unwrap();
        assert_eq!(ler(&copia).unwrap()[0].item.descricao, "Corrigi o filtro");
        drop(copia);
        std::fs::remove_file(nome).unwrap();
    }
}
