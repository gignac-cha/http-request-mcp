use std::collections::HashMap;
use std::io::{self, Read};

use reqwest::header::{HeaderMap, HeaderName, HeaderValue};
use serde_json::{json, Value};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input)?;

    let payload: Value = serde_json::from_str(&input)?;

    let method = payload["method"].as_str().unwrap_or("GET").to_uppercase();
    let url = payload["url"].as_str().unwrap_or("");
    let body = payload["body"].as_str().unwrap_or("");

    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(30))
        .build()?;

    let mut request_builder = match method.as_str() {
        "GET" => client.get(url),
        "POST" => client.post(url),
        "PUT" => client.put(url),
        "PATCH" => client.patch(url),
        "DELETE" => client.delete(url),
        "HEAD" => client.head(url),
        "OPTIONS" => client.request(reqwest::Method::OPTIONS, url),
        _ => {
            eprintln!("unsupported HTTP method: {}", method);
            std::process::exit(1);
        }
    };

    if let Some(headers_value) = payload.get("headers") {
        if let Some(headers_map) = headers_value.as_object() {
            let mut header_map = HeaderMap::new();
            for (key, value) in headers_map {
                if let Some(value_string) = value.as_str() {
                    if let (Ok(name), Ok(val)) = (
                        HeaderName::from_bytes(key.as_bytes()),
                        HeaderValue::from_str(value_string),
                    ) {
                        header_map.insert(name, val);
                    }
                }
            }
            request_builder = request_builder.headers(header_map);
        }
    }

    if !body.is_empty() && !matches!(method.as_str(), "GET" | "HEAD") {
        request_builder = request_builder.body(body.to_string());
    }

    let response = request_builder.send().await?;

    let status = response.status().as_u16();

    let mut headers: HashMap<String, String> = HashMap::new();
    for (key, value) in response.headers() {
        if let Ok(value_string) = value.to_str() {
            headers.insert(key.as_str().to_string(), value_string.to_string());
        }
    }

    let response_body = response.text().await?;

    let result = json!({
        "status": status,
        "headers": headers,
        "body": response_body,
    });

    print!("{}", serde_json::to_string(&result)?);

    Ok(())
}
