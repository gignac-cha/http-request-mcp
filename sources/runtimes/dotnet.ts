import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { HTTPRequest, HTTPResponse, RuntimeHandler } from "../types.ts";
import { executeSubprocess } from "../tools/subprocess.ts";

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const DOTNET_DIRECTORY = resolve(currentDirectory, "../../runtimes/dotnet");
const DOTNET_BINARY = resolve(DOTNET_DIRECTORY, "bin/Release/net10.0/http-request-mcp-server");

export class DotnetHTTPRuntime implements RuntimeHandler {
  async execute(request: HTTPRequest): Promise<HTTPResponse> {
    const useBinary = existsSync(DOTNET_BINARY);
    const command = useBinary ? DOTNET_BINARY : "dotnet";
    const arguments_ = useBinary ? [] : ["run"];
    return executeSubprocess(command, arguments_, DOTNET_DIRECTORY, request, ".NET");
  }
}
