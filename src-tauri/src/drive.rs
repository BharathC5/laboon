use reqwest::blocking::Client;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::time::Duration;
use tiny_http::{Response, Server};
use url::Url;

// IMPORTANT: Replace these with your actual Desktop Client ID & Secret
const CLIENT_ID: &str = "YOUR_GOOGLE_CLIENT_ID_HERE";
const CLIENT_SECRET: &str = "YOUR_GOOGLE_CLIENT_SECRET_HERE";
const REDIRECT_URI: &str = "http://127.0.0.1:34567";

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct OAuthTokens {
    pub access_token: String,
    pub refresh_token: Option<String>,
    pub expires_in: i64,
}

#[derive(Serialize, Deserialize, Debug)]
struct UserInfo {
    email: String,
}

pub fn start_oauth_flow() -> Result<OAuthTokens, String> {
    let server = Server::http("127.0.0.1:34567")
        .map_err(|e| format!("Could not start loopback server: {}", e))?;

    let auth_url = format!(
        "https://accounts.google.com/o/oauth2/v2/auth?client_id={}&redirect_uri={}&response_type=code&scope=https://www.googleapis.com/auth/drive.file%20email&access_type=offline&prompt=consent",
        CLIENT_ID, REDIRECT_URI
    );

    // Open the browser
    if let Err(e) = open::that(&auth_url) {
        return Err(format!("Failed to open browser: {}", e));
    }

    // Wait for the redirect request
    let mut authorization_code = String::new();
    for request in server.incoming_requests() {
        let url = format!("http://localhost{}", request.url());
        if let Ok(parsed) = Url::parse(&url) {
            let mut pairs = parsed.query_pairs();
            if let Some((_, code)) = pairs.find(|(k, _)| k == "code") {
                authorization_code = code.into_owned();
                let html = r#"<html><body style="font-family:sans-serif;text-align:center;padding-top:100px;"><h1>Auth Successful!</h1><p>You can close this tab and return to Lagoon.</p></body></html>"#;
                let response = Response::from_string(html).with_header(
                    tiny_http::Header::from_bytes(&b"Content-Type"[..], &b"text/html"[..]).unwrap(),
                );
                request.respond(response).ok();
                break;
            }
        }
    }

    // Exchange code for tokens
    exchange_code_for_token(&authorization_code)
}

fn exchange_code_for_token(code: &str) -> Result<OAuthTokens, String> {
    let client = Client::builder()
        .timeout(Duration::from_secs(10))
        .build()
        .map_err(|e| e.to_string())?;

    let mut params = HashMap::new();
    params.insert("client_id", CLIENT_ID);
    params.insert("client_secret", CLIENT_SECRET);
    params.insert("code", code);
    params.insert("redirect_uri", REDIRECT_URI);
    params.insert("grant_type", "authorization_code");

    let res = client
        .post("https://oauth2.googleapis.com/token")
        .form(&params)
        .send()
        .map_err(|e| format!("Token request failed: {}", e))?;

    if res.status().is_success() {
        let tokens: OAuthTokens = res.json().map_err(|e| format!("Token parse error: {}", e))?;
        Ok(tokens)
    } else {
        let err = res.text().unwrap_or_default();
        Err(format!("Google OAuth Error: {}", err))
    }
}

pub fn get_user_email(access_token: &str) -> Result<String, String> {
    let client = Client::new();
    let res = client
        .get("https://www.googleapis.com/oauth2/v2/userinfo")
        .bearer_auth(access_token)
        .send()
        .map_err(|e| e.to_string())?;

    if res.status().is_success() {
        let info: UserInfo = res.json().map_err(|e| e.to_string())?;
        Ok(info.email)
    } else {
        Err("Could not fetch user info".into())
    }
}

pub fn ensure_lagoon_folder(access_token: &str) -> Result<String, String> {
    let client = Client::new();
    
    // 1. Search for existing folder
    let query = "mimeType='application/vnd.google-apps.folder' and name='Lagoon Exports' and trashed=false";
    let search_url = format!("https://www.googleapis.com/drive/v3/files?q={}", urlencoding::encode(query));
    
    let res = client.get(&search_url)
        .bearer_auth(access_token)
        .send()
        .map_err(|e| e.to_string())?;

    if res.status().is_success() {
        let json: serde_json::Value = res.json().map_err(|e| e.to_string())?;
        if let Some(files) = json["files"].as_array() {
            if let Some(folder) = files.first() {
                if let Some(id) = folder["id"].as_str() {
                    return Ok(id.to_string());
                }
            }
        }
    }

    // 2. Create folder if not found
    let mut body = HashMap::new();
    body.insert("name", "Lagoon Exports");
    body.insert("mimeType", "application/vnd.google-apps.folder");

    let res = client.post("https://www.googleapis.com/drive/v3/files")
        .bearer_auth(access_token)
        .json(&body)
        .send()
        .map_err(|e| e.to_string())?;

    if res.status().is_success() {
        let json: serde_json::Value = res.json().map_err(|e| e.to_string())?;
        if let Some(id) = json["id"].as_str() {
            return Ok(id.to_string());
        }
    }

    Err("Failed to create Google Drive folder".into())
}

pub fn upload_file_to_drive(access_token: &str, folder_id: &str, filename: &str, file_data: &[u8]) -> Result<(), String> {
    let client = Client::new();
    
    // Multipart upload requires a bit of construction, or we can use the simple upload endpoint
    // since it's just an Excel file (usually < 5MB).
    // Simple upload doesn't allow setting the parent directly, we need multipart for that.
    
    let boundary = "LAGOON_BOUNDARY";
    
    let metadata = serde_json::json!({
        "name": filename,
        "parents": [folder_id]
    });
    
    let mut body = Vec::new();
    // Metadata part
    body.extend_from_slice(format!("--{}\r\n", boundary).as_bytes());
    body.extend_from_slice(b"Content-Type: application/json; charset=UTF-8\r\n\r\n");
    body.extend_from_slice(metadata.to_string().as_bytes());
    body.extend_from_slice(b"\r\n");
    
    // Media part
    body.extend_from_slice(format!("--{}\r\n", boundary).as_bytes());
    body.extend_from_slice(b"Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\r\n\r\n");
    body.extend_from_slice(file_data);
    body.extend_from_slice(b"\r\n");
    body.extend_from_slice(format!("--{}--\r\n", boundary).as_bytes());

    let res = client.post("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart")
        .bearer_auth(access_token)
        .header("Content-Type", format!("multipart/related; boundary={}", boundary))
        .body(body)
        .send()
        .map_err(|e| e.to_string())?;

    if res.status().is_success() {
        Ok(())
    } else {
        let err = res.text().unwrap_or_default();
        Err(format!("Upload failed: {}", err))
    }
}
