import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { HTTPRequest, HTTPResponse, RuntimeHandler } from "../types.ts";
import { executeSubprocess } from "../tools/subprocess.ts";

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const RUST_DIRECTORY = resolve(currentDirectory, "../../runtimes/rust");
const RUST_BINARY = resolve(RUST_DIRECTORY, "target/release/http-request-mcp-server");

export class ReqwestRuntime implements RuntimeHandler {
  async execute(request: HTTPRequest): Promise<HTTPResponse> {
    const useBinary = existsSync(RUST_BINARY);
    const command = useBinary ? RUST_BINARY : "cargo";
    const arguments_ = useBinary ? [] : ["run", "--quiet"];
    return executeSubprocess(command, arguments_, RUST_DIRECTORY, request, "Rust");
  }
}
