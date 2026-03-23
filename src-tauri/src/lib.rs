use base64::{engine::general_purpose::STANDARD as B64, Engine};
use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{AppHandle, Manager, State};

pub mod drive;

// ── Managed state ────────────────────────────────────────────────
pub struct DbConn(pub Mutex<Connection>);

// ── DB init ──────────────────────────────────────────────────────
fn db_path(app: &AppHandle) -> PathBuf {
    let dir = app
        .path()
        .app_data_dir()
        .expect("cannot resolve app-data dir");
    fs::create_dir_all(&dir).ok();
    dir.join("lagoon.db")
}

fn open_db(app: &AppHandle) -> Connection {
    let path = db_path(app);
    let conn = Connection::open(&path).expect("cannot open SQLite database");
    conn.execute_batch(
        "PRAGMA journal_mode=WAL;
         PRAGMA foreign_keys=ON;

         CREATE TABLE IF NOT EXISTS people (
             name TEXT PRIMARY KEY
         );

         CREATE TABLE IF NOT EXISTS transactions (
             id            INTEGER PRIMARY KEY AUTOINCREMENT,
             date          TEXT    NOT NULL,
             desc          TEXT    NOT NULL,
             amount        REAL    NOT NULL,
             paid_by       TEXT    NOT NULL,
             split_mode    TEXT    NOT NULL,
             people        TEXT    NOT NULL DEFAULT '[]',
             split_amounts TEXT    NOT NULL DEFAULT '{}',
             category      TEXT    NOT NULL DEFAULT 'Other',
             tags          TEXT    NOT NULL DEFAULT '[]',
             notes         TEXT    NOT NULL DEFAULT ''
         );

         CREATE TABLE IF NOT EXISTS settlements (
             id     INTEGER PRIMARY KEY AUTOINCREMENT,
             person TEXT    NOT NULL,
             amount REAL    NOT NULL,
             date   TEXT    NOT NULL,
             note   TEXT    NOT NULL DEFAULT ''
         );",
    )
    .expect("schema init failed");
    conn
}

// ── Data types ───────────────────────────────────────────────────
#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct Transaction {
    pub id:            i64,
    pub date:          String,
    pub desc:          String,
    pub amount:        f64,
    pub paid_by:       String,
    pub split_mode:    String,
    pub people:        serde_json::Value,
    pub split_amounts: serde_json::Value,
    pub category:      String,
    pub tags:          serde_json::Value,
    pub notes:         String,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct Settlement {
    pub id:     i64,
    pub person: String,
    pub amount: f64,
    pub date:   String,
    pub note:   String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppData {
    pub transactions: Vec<Transaction>,
    pub people:       Vec<String>,
    pub settlements:  Vec<Settlement>,
}

// ── Commands ─────────────────────────────────────────────────────
pub mod commands {
    use super::*;

    #[tauri::command]
    pub fn load_data(state: State<DbConn>) -> Result<AppData, String> {
        let conn = state.0.lock().unwrap();

        let mut stmt = conn
            .prepare(
                "SELECT id,date,desc,amount,paid_by,split_mode,
                        people,split_amounts,category,tags,notes
                 FROM transactions ORDER BY date DESC",
            )
            .map_err(|e| e.to_string())?;

        let transactions: Vec<Transaction> = stmt
            .query_map([], |row| {
                let people_s: String        = row.get(6)?;
                let amounts_s: String       = row.get(7)?;
                let tags_s: String          = row.get(9)?;
                Ok(Transaction {
                    id:            row.get(0)?,
                    date:          row.get(1)?,
                    desc:          row.get(2)?,
                    amount:        row.get(3)?,
                    paid_by:       row.get(4)?,
                    split_mode:    row.get(5)?,
                    people:        serde_json::from_str(&people_s).unwrap_or_default(),
                    split_amounts: serde_json::from_str(&amounts_s).unwrap_or_default(),
                    category:      row.get(8)?,
                    tags:          serde_json::from_str(&tags_s).unwrap_or_default(),
                    notes:         row.get(10)?,
                })
            })
            .map_err(|e| e.to_string())?
            .filter_map(|r| r.ok())
            .collect();

        let mut stmt = conn
            .prepare("SELECT name FROM people ORDER BY name")
            .map_err(|e| e.to_string())?;

        let mut people: Vec<String> = stmt
            .query_map([], |row| row.get(0))
            .map_err(|e| e.to_string())?
            .filter_map(|r| r.ok())
            .collect();

        people.retain(|p| p != "You");
        people.insert(0, "You".to_string());

        let mut stmt = conn
            .prepare("SELECT id,person,amount,date,note FROM settlements ORDER BY date DESC")
            .map_err(|e| e.to_string())?;

        let settlements: Vec<Settlement> = stmt
            .query_map([], |row| {
                Ok(Settlement {
                    id:     row.get(0)?,
                    person: row.get(1)?,
                    amount: row.get(2)?,
                    date:   row.get(3)?,
                    note:   row.get(4)?,
                })
            })
            .map_err(|e| e.to_string())?
            .filter_map(|r| r.ok())
            .collect();

        Ok(AppData { transactions, people, settlements })
    }

    #[derive(Deserialize)]
    #[serde(rename_all = "camelCase")]
    pub struct SaveExpenseArgs {
        pub id:            Option<i64>,
        pub date:          String,
        pub desc:          String,
        pub amount:        f64,
        pub paid_by:       String,
        pub split_mode:    String,
        pub people:        serde_json::Value,
        pub split_amounts: serde_json::Value,
        pub category:      String,
        pub tags:          serde_json::Value,
        pub notes:         String,
    }

    #[tauri::command]
    pub fn save_expense(args: SaveExpenseArgs, state: State<DbConn>) -> Result<i64, String> {
        let conn     = state.0.lock().unwrap();
        let people_s = args.people.to_string();
        let amounts_s = args.split_amounts.to_string();
        let tags_s   = args.tags.to_string();

        if let Some(id) = args.id {
            conn.execute(
                "UPDATE transactions
                 SET date=?1, desc=?2, amount=?3, paid_by=?4, split_mode=?5,
                     people=?6, split_amounts=?7, category=?8, tags=?9, notes=?10
                 WHERE id=?11",
                params![
                    args.date, args.desc, args.amount, args.paid_by, args.split_mode,
                    people_s, amounts_s, args.category, tags_s, args.notes, id
                ],
            )
            .map_err(|e| e.to_string())?;
            Ok(id)
        } else {
            conn.execute(
                "INSERT INTO transactions
                 (date,desc,amount,paid_by,split_mode,people,split_amounts,category,tags,notes)
                 VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)",
                params![
                    args.date, args.desc, args.amount, args.paid_by, args.split_mode,
                    people_s, amounts_s, args.category, tags_s, args.notes
                ],
            )
            .map_err(|e| e.to_string())?;
            Ok(conn.last_insert_rowid())
        }
    }

    #[tauri::command]
    pub fn delete_expense(id: i64, state: State<DbConn>) -> Result<(), String> {
        let conn = state.0.lock().unwrap();
        conn.execute("DELETE FROM transactions WHERE id=?1", params![id])
            .map_err(|e| e.to_string())?;
        Ok(())
    }

    #[tauri::command]
    pub fn add_person(name: String, state: State<DbConn>) -> Result<(), String> {
        let conn = state.0.lock().unwrap();
        conn.execute("INSERT OR IGNORE INTO people (name) VALUES (?1)", params![name])
            .map_err(|e| e.to_string())?;
        Ok(())
    }

    #[tauri::command]
    pub fn delete_person(name: String, state: State<DbConn>) -> Result<(), String> {
        let conn = state.0.lock().unwrap();
        conn.execute("DELETE FROM people WHERE name=?1", params![name])
            .map_err(|e| e.to_string())?;
        Ok(())
    }

    #[derive(Deserialize)]
    #[serde(rename_all = "camelCase")]
    pub struct SettlementArgs {
        pub person: String,
        pub amount: f64,
        pub date:   String,
        pub note:   String,
    }

    #[tauri::command]
    pub fn add_settlement(args: SettlementArgs, state: State<DbConn>) -> Result<i64, String> {
        let conn = state.0.lock().unwrap();
        conn.execute(
            "INSERT INTO settlements (person,amount,date,note) VALUES (?1,?2,?3,?4)",
            params![args.person, args.amount, args.date, args.note],
        )
        .map_err(|e| e.to_string())?;
        Ok(conn.last_insert_rowid())
    }

    #[tauri::command]
    pub fn write_xlsx(
        app: AppHandle,
        filename: String,
        data: String,
    ) -> Result<String, String> {
        let bytes = B64.decode(&data).map_err(|e| e.to_string())?;

        let dir = app
            .path()
            .document_dir()
            .or_else(|_| app.path().app_data_dir())
            .map_err(|e| e.to_string())?;

        fs::create_dir_all(&dir).ok();
        let out = dir.join(&filename);
        fs::write(&out, &bytes).map_err(|e| e.to_string())?;
        Ok(out.to_string_lossy().into_owned())
    }

    #[tauri::command]
    pub fn read_file_base64(path: String) -> Result<String, String> {
        let bytes = fs::read(&path).map_err(|e| e.to_string())?;
        Ok(B64.encode(&bytes))
    }

    #[derive(Serialize)]
    pub struct DriveConnectResult {
        pub access_token: String,
        pub email: String,
    }

    #[tauri::command]
    pub async fn connect_drive() -> Result<DriveConnectResult, String> {
        // Run blocking OAuth flow in a background thread
        let tokens = tauri::async_runtime::spawn_blocking(|| crate::drive::start_oauth_flow())
            .await
            .map_err(|e| e.to_string())??;

        let email = tauri::async_runtime::spawn_blocking({
            let token = tokens.access_token.clone();
            move || crate::drive::get_user_email(&token)
        })
        .await
        .map_err(|e| e.to_string())??;

        Ok(DriveConnectResult {
            access_token: tokens.access_token,
            email,
        })
    }

    #[tauri::command]
    pub async fn upload_to_drive(
        access_token: String,
        filename: String,
        data_base64: String,
    ) -> Result<(), String> {
        let bytes = B64.decode(&data_base64).map_err(|e| e.to_string())?;

        let folder_id = tauri::async_runtime::spawn_blocking({
            let token = access_token.clone();
            move || crate::drive::ensure_lagoon_folder(&token)
        })
        .await
        .map_err(|e| e.to_string())??;

        tauri::async_runtime::spawn_blocking(move || {
            crate::drive::upload_file_to_drive(&access_token, &folder_id, &filename, &bytes)
        })
        .await
        .map_err(|e| e.to_string())??;

        Ok(())
    }
}

// ── App entry point ──────────────────────────────────────────────
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let conn = open_db(app.handle());
            let count: i64 = conn
                .query_row("SELECT COUNT(*) FROM people", [], |r| r.get(0))
                .unwrap_or(0);
            if count == 0 {
                conn.execute("INSERT OR IGNORE INTO people (name) VALUES ('You')", [])
                    .ok();
            }
            app.manage(DbConn(Mutex::new(conn)));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::load_data,
            commands::save_expense,
            commands::delete_expense,
            commands::add_person,
            commands::delete_person,
            commands::add_settlement,
            commands::write_xlsx,
            commands::read_file_base64,
            commands::connect_drive,
            commands::upload_to_drive,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application")
}
