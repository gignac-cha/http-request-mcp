import { spawn } from "node:child_process";
import type { HTTPRequest, HTTPResponse, RuntimeHandler } from "../types.ts";

export class CurlRuntime implements RuntimeHandler {
  async execute(request: HTTPRequest): Promise<HTTPResponse> {
    const method = request.method.toUpperCase();
    const arguments_: string[] = ["-s", "-i", "-L", "--max-time", "30"];

    if (method === "HEAD") {
      arguments_.push("--head");
    } else {
      arguments_.push("-X", method);
    }

    if (request.headers) {
      for (const [key, value] of Object.entries(request.headers)) {
        arguments_.push("-H", `${key}: ${value}`);
      }
    }

    if (request.body && !["GET", "HEAD"].includes(method)) {
      arguments_.push("-d", request.body);
    }

    arguments_.push(request.url);

    return new Promise((resolve, reject) => {
      const process = spawn("curl", arguments_, { timeout: 35000 });
      let stdout = "";
      let stderr = "";

      process.stdout.on("data", (data: Buffer) => {
        stdout += data.toString();
      });

      process.stderr.on("data", (data: Buffer) => {
        stderr += data.toString();
      });

      process.on("error", (error) => {
        reject(new Error(`curl spawn error: ${error.message}`));
      });

      process.on("close", (code) => {
        if (code !== 0) {
          reject(new Error(`curl exited with code ${code}: ${stderr}`));
          return;
        }

        const parsed = parseCurlOutput(stdout);
        resolve(parsed);
      });
    });
  }
}

export function parseCurlOutput(output: string): HTTPResponse {
  const separator = "\r\n\r\n";
  let headerStart = 0;
  let headerEnd = -1;

  while (true) {
    const index = output.indexOf(separator, headerStart);
    if (index === -1) break;

    headerEnd = index;
    const afterHeaders = output.slice(index + separator.length);
    if (afterHeaders.startsWith("HTTP/")) {
      headerStart = index + separator.length;
      continue;
    }
    break;
  }

  let headerSection = "";
  let body = "";

  if (headerEnd >= 0) {
    headerSection = output.slice(headerStart, headerEnd);
    body = output.slice(headerEnd + separator.length);
  } else {
    body = output;
  }

  let status = 0;
  const headers: Record<string, string> = {};

  if (headerSection) {
    const headerLines = headerSection.split("\r\n");
    const statusLine = headerLines[0] ?? "";
    const statusMatch = statusLine.match(/HTTP\/[\d.]+ (\d+)/);
    if (statusMatch) {
      status = parseInt(statusMatch[1]!, 10);
    }

    for (const line of headerLines.slice(1)) {
      const colonIndex = line.indexOf(":");
      if (colonIndex > 0) {
        const key = line.slice(0, colonIndex).trim().toLowerCase();
        const value = line.slice(colonIndex + 1).trim();
        headers[key] = value;
      }
    }
  }

  return { status, headers, body };
}
