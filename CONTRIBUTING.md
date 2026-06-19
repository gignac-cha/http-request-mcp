# Contributing

## Development Setup

### Requirements

- Node.js >= 25
- pnpm
- Python >= 3.10 + uv (optional)
- Go >= 1.26 (optional)
- Rust >= 1.93 (optional)
- .NET >= 10.0 (optional)

### Install

```bash
pnpm install
```

### Build runtimes

```bash
pnpm build:runtimes
```

### Run tests

```bash
pnpm test                # unit tests
pnpm test:integration    # integration tests (builds runtimes first)
pnpm test:all            # all tests
```

## Project Conventions

See [CLAUDE.md](./CLAUDE.md) for full coding conventions:

- **No abbreviations** in folder/file/variable names
- **snake_case** for MCP tool names
- **TypeScript `.ts` extension** in all imports
- **`??` instead of `||`** for nullish coalescing
- **pnpm** for package management

## Adding a new runtime

1. Create `runtimes/<name>/` with the HTTP client executable
2. The executable reads JSON from stdin, makes the HTTP request, writes JSON to stdout
3. Create `sources/runtimes/<name>.ts` using `executeSubprocess()` from `sources/tools/subprocess.ts`
4. Register the runtime in `sources/server.ts`
5. Add detection logic in `sources/detect.ts`
6. Add integration tests in `tests/integrations/<name>.test.ts`

## JSON stdin/stdout Protocol

All subprocess runtimes use the same protocol:

### Input (stdin)

```json
{ "method": "GET", "url": "https://example.com", "headers": {}, "body": "" }
```

### Output (stdout)

```json
{ "status": 200, "headers": {}, "body": "" }
```
