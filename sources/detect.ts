import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const execFileAsync = promisify(execFile);
const currentDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(currentDirectory, "..");

interface RuntimeAvailability {
  node_fetch: boolean;
  curl: boolean;
  python_requests: boolean;
  go_http: boolean;
  rust_reqwest: boolean;
  dotnet_http: boolean;
}

async function commandExists(command: string): Promise<boolean> {
  try {
    await execFileAsync("which", [command]);
    return true;
  } catch {
    return false;
  }
}

export async function detectRuntimes(): Promise<RuntimeAvailability> {
  const availability: RuntimeAvailability = {
    node_fetch: true,
    curl: await commandExists("curl"),
    python_requests: false,
    go_http: false,
    rust_reqwest: false,
    dotnet_http: false,
  };

  {
    const venvPython = resolve(projectRoot, "runtimes/python/.venv/bin/python");
    const globalVenv = resolve(projectRoot, ".venv/bin/python");
    const pythonBin = existsSync(venvPython) ? venvPython
      : existsSync(globalVenv) ? globalVenv
      : "python3";
    try {
      await execFileAsync(pythonBin, ["-c", "import requests"]);
      availability.python_requests = true;
    } catch {
      // python3 not found or requests not installed
    }
  }

  if (await commandExists("go")) {
    const goBinary = resolve(projectRoot, "runtimes/go/go_http_client");
    const goSource = resolve(projectRoot, "runtimes/go/main.go");
    if (existsSync(goBinary) || existsSync(goSource)) {
      availability.go_http = true;
    }
  }

  if (await commandExists("cargo")) {
    const rustBinary = resolve(projectRoot, "runtimes/rust/target/release/http-request-mcp-server");
    const rustSource = resolve(projectRoot, "runtimes/rust/src/main.rs");
    if (existsSync(rustBinary) || existsSync(rustSource)) {
      availability.rust_reqwest = true;
    }
  }

  if (await commandExists("dotnet")) {
    const dotnetProject = resolve(projectRoot, "runtimes/dotnet/http-request-mcp-server.csproj");
    if (existsSync(dotnetProject)) {
      availability.dotnet_http = true;
    }
  }

  return availability;
}

export function logAvailability(availability: RuntimeAvailability): void {
  const entries: [string, boolean][] = [
    ["node_fetch (Node.js fetch)", availability.node_fetch],
    ["curl", availability.curl],
    ["python_requests (Python requests)", availability.python_requests],
    ["go_http (Go net/http)", availability.go_http],
    ["rust_reqwest (Rust reqwest)", availability.rust_reqwest],
    ["dotnet_http (.NET HttpClient)", availability.dotnet_http],
  ];

  for (const [name, available] of entries) {
    const symbol = available ? "\u2713" : "\u2717";
    const status = available ? "available" : "not found, skipping";
    console.error(`${symbol} ${name}: ${status}`);
  }
}
