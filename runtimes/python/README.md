# Python Runtime (requests)

Python `requests` 라이브러리를 사용한 HTTP 클라이언트 executor.

## Tools

`python_requests_request`, `python_requests_get`, `python_requests_post`, `python_requests_put`, `python_requests_patch`, `python_requests_delete`, `python_requests_head`, `python_requests_options`

## Dependencies

- Python >= 3.10
- `requests` 라이브러리

## Environment

```bash
uv venv
uv pip install requests
```

## Protocol

stdin으로 JSON을 받아 HTTP 요청을 실행하고 stdout으로 JSON 결과를 반환합니다.

### Input (stdin)

```json
{
  "method": "GET",
  "url": "https://example.com",
  "headers": { "Authorization": "Bearer token" },
  "body": ""
}
```

### Output (stdout)

```json
{
  "status": 200,
  "headers": { "content-type": "text/html" },
  "body": "<!doctype html>..."
}
```

## Standalone Usage

```bash
echo '{"method":"GET","url":"https://httpbin.org/get"}' | .venv/bin/python runtimes/python/http_client.py
```
