import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { HTTPRequest, HTTPResponse, RuntimeHandler } from "../types.ts";
import { executeSubprocess } from "../tools/subprocess.ts";

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(currentDirectory, "../..");
const PYTHON_SCRIPT = resolve(projectRoot, "runtimes/python/http_client.py");
const RUNTIME_VENV = resolve(projectRoot, "runtimes/python/.venv/bin/python");
const ROOT_VENV = resolve(projectRoot, ".venv/bin/python");

function findPython(): string {
  if (existsSync(RUNTIME_VENV)) return RUNTIME_VENV;
  if (existsSync(ROOT_VENV)) return ROOT_VENV;
  return "python3";
}

export class PythonRequestsRuntime implements RuntimeHandler {
  async execute(request: HTTPRequest): Promise<HTTPResponse> {
    return executeSubprocess(findPython(), [PYTHON_SCRIPT], projectRoot, request, "Python");
  }
}
