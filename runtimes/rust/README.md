# Rust Runtime (reqwest)

Rust `reqwest` 라이브러리를 사용한 HTTP 클라이언트 executor.

## Tools

`rust_reqwest_request`, `rust_reqwest_get`, `rust_reqwest_post`, `rust_reqwest_put`, `rust_reqwest_patch`, `rust_reqwest_delete`, `rust_reqwest_head`, `rust_reqwest_options`

## Dependencies

- Rust >= 1.93
- `reqwest`, `tokio`, `serde_json`

## Build

```bash
cd runtimes/rust
cargo build --release
```

## Protocol

stdin으로 JSON을 받아 HTTP 요청을 실행하고 stdout으로 JSON 결과를 반환합니다.

### Input (stdin)

```json
{
  "method": "POST",
  "url": "https://example.com/api",
  "headers": { "Content-Type": "application/json" },
  "body": "{\"key\":\"value\"}"
}
```

### Output (stdout)

```json
{
  "status": 201,
  "headers": { "content-type": "application/json" },
  "body": "{\"id\":1}"
}
```

## Standalone Usage

```bash
echo '{"method":"GET","url":"https://httpbin.org/get"}' | cargo run --quiet
```
