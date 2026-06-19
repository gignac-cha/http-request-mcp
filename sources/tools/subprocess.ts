import { spawn } from "node:child_process";
import type { HTTPRequest, HTTPResponse } from "../types.ts";

const SUBPROCESS_TIMEOUT = 30000;
const MAX_RESPONSE_SIZE = 10 * 1024 * 1024; // 10MB

export function executeSubprocess(
  command: string,
  arguments_: string[],
  cwd: string,
  request: HTTPRequest,
  label: string,
): Promise<HTTPResponse> {
  return new Promise((resolve, reject) => {
    const childProcess = spawn(command, arguments_, { cwd, timeout: SUBPROCESS_TIMEOUT });
    let stdout = "";
    let stderr = "";
    let truncated = false;

    childProcess.stdout.on("data", (data: Buffer) => {
      if (truncated) return;
      stdout += data.toString();
      if (stdout.length > MAX_RESPONSE_SIZE) {
        truncated = true;
        childProcess.kill();
        reject(new Error(`${label} response exceeded ${MAX_RESPONSE_SIZE} bytes`));
      }
    });

    childProcess.stderr.on("data", (data: Buffer) => {
      stderr += data.toString();
    });

    childProcess.on("error", (error) => {
      reject(new Error(`${label} spawn error: ${error.message}`));
    });

    childProcess.stdin.write(JSON.stringify(request));
    childProcess.stdin.end();

    childProcess.on("close", (code, signal) => {
      if (signal === "SIGTERM") {
        reject(new Error(`${label} timed out after ${SUBPROCESS_TIMEOUT}ms`));
        return;
      }

      if (code !== 0) {
        reject(new Error(`${label} exited with code ${code}: ${stderr}`));
        return;
      }

      try {
        const parsed = JSON.parse(stdout);
        if (typeof parsed.status !== "number" || typeof parsed.headers !== "object" || typeof parsed.body !== "string") {
          reject(new Error(`${label} returned invalid response shape: ${stdout.slice(0, 200)}`));
          return;
        }
        resolve(parsed as HTTPResponse);
      } catch {
        reject(new Error(`${label} returned invalid JSON: ${stdout.slice(0, 200)}`));
      }
    });
  });
}
