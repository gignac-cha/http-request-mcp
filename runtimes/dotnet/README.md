# .NET Runtime (HttpClient)

.NET `HttpClient`를 사용한 HTTP 클라이언트 executor.

## Tools

`dotnet_http_request`, `dotnet_http_get`, `dotnet_http_post`, `dotnet_http_put`, `dotnet_http_patch`, `dotnet_http_delete`, `dotnet_http_head`, `dotnet_http_options`

## Dependencies

- .NET >= 10.0
- 외부 NuGet 패키지 없음 (System.Net.Http 사용)

## Build

```bash
cd runtimes/dotnet
dotnet build
```

## Protocol

stdin으로 JSON을 받아 HTTP 요청을 실행하고 stdout으로 JSON 결과를 반환합니다.

### Input (stdin)

```json
{
  "method": "GET",
  "url": "https://example.com",
  "headers": { "Accept": "text/html" }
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
echo '{"method":"GET","url":"https://httpbin.org/get"}' | dotnet run --project runtimes/dotnet
```
