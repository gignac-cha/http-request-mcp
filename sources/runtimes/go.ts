import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { HTTPRequest, HTTPResponse, RuntimeHandler } from "../types.ts";
import { executeSubprocess } from "../tools/subprocess.ts";

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const GO_DIRECTORY = resolve(currentDirectory, "../../runtimes/go");
const GO_BINARY = resolve(GO_DIRECTORY, "go_http_client");

export class GoHTTPRuntime implements RuntimeHandler {
  async execute(request: HTTPRequest): Promise<HTTPResponse> {
    const useBinary = existsSync(GO_BINARY);
    const command = useBinary ? GO_BINARY : "go";
    const arguments_ = useBinary ? [] : ["run", "."];
    return executeSubprocess(command, arguments_, GO_DIRECTORY, request, "Go");
  }
}
