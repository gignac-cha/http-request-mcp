# Go Runtime (net/http)

Go 표준 라이브러리 `net/http`를 사용한 HTTP 클라이언트 executor.

## Tools

`go_http_request`, `go_http_get`, `go_http_post`, `go_http_put`, `go_http_patch`, `go_http_delete`, `go_http_head`, `go_http_options`

## Dependencies

- Go >= 1.26
- 외부 의존성 없음 (표준 라이브러리만 사용)

## Protocol

stdin으로 JSON을 받아 HTTP 요청을 실행하고 stdout으로 JSON 결과를 반환합니다.

### Input (stdin)

```json
{
  "method": "GET",
  "url": "https://example.com",
  "headers": { "Accept": "application/json" }
}
```

### Output (stdout)

```json
{
  "status": 200,
  "headers": { "content-type": "application/json" },
  "body": "{\"key\":\"value\"}"
}
```

## Standalone Usage

```bash
echo '{"method":"GET","url":"https://httpbin.org/get"}' | go run runtimes/go/main.go
```
