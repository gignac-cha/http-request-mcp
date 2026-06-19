# http-request-mcp-server

HTTP 요청을 다양한 런타임/라이브러리로 실행하는 MCP (Model Context Protocol) 서버.

## Supported Runtimes

| Runtime | Library | Tool Prefix |
|---------|---------|-------------|
| Node.js | `fetch` (native) | `node_fetch_*` |
| Python | `requests` | `python_requests_*` |
| curl | `curl` (system binary) | `curl_*` |
| Go | `net/http` (native) | `go_http_*` |
| Rust | `reqwest` | `rust_reqwest_*` |
| C# (.NET) | `HttpClient` (native) | `dotnet_http_*` |

## Tools

각 런타임별로 7개의 HTTP method 도구 + 1개의 통합 도구를 제공합니다 (총 48개):

### Method별 도구 (42개)

`get`, `post`, `put`, `patch`, `delete`, `head`, `options`

예: `node_fetch_get`, `python_requests_post`, `curl_put`, `go_http_patch`, `rust_reqwest_delete`, `dotnet_http_head`

### 통합 도구 (6개)

method를 인자로 받아 하나의 도구로 모든 HTTP method를 처리합니다:

`node_fetch_request`, `curl_request`, `python_requests_request`, `go_http_request`, `rust_reqwest_request`, `dotnet_http_request`

## Requirements

- **OS**: macOS, Linux (Windows not supported)
- Node.js >= 25
- Python >= 3.10
- curl
- Go >= 1.26
- Rust >= 1.93
- .NET >= 10.0

## Installation

```bash
pnpm install
uv pip install "mcp[cli]" requests
cd runtimes/go && go mod tidy
cd runtimes/rust && cargo build
cd runtimes/dotnet && dotnet build
```

## Usage

### stdio transport (Claude Desktop, VS Code)

```json
{
  "mcpServers": {
    "http-request": {
      "command": "node",
      "args": ["path/to/sources/server.ts"]
    }
  }
}
```

### Run directly

```bash
node sources/server.ts
```

## Architecture

```
sources/
├── server.ts              # MCP server (registers 48 tools)
├── types.ts               # Shared types
└── runtimes/
    ├── fetch.ts           # Node.js fetch (direct)
    ├── curl.ts            # curl (subprocess)
    ├── python.ts          # Python requests (subprocess)
    ├── go.ts              # Go net/http (subprocess)
    ├── rust.ts            # Rust reqwest (subprocess)
    └── dotnet.ts          # .NET HttpClient (subprocess)
runtimes/
├── python/http_client.py  # Python executor
├── go/main.go             # Go executor
├── rust/src/main.rs       # Rust executor
└── dotnet/Program.cs      # .NET executor
```

MCP 서버는 TypeScript로 작성되며, Node.js fetch와 curl은 직접 처리하고, Python/Go/Rust/.NET은 subprocess로 JSON을 주고받아 실행합니다.

## Tool Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `url` | string (URL) | Yes | Request URL |
| `headers` | Record<string, string> | No | Request headers |
| `body` | string | No | Request body (POST, PUT, PATCH only) |

## Response Format

```json
{
  "status": 200,
  "headers": { "content-type": "application/json" },
  "body": "response body"
}
```

## License

ISC
