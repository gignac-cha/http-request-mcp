#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { HTTP_METHODS, type RuntimeHandler, validateHeaders } from "./types.ts";
import { FetchRuntime } from "./runtimes/fetch.ts";
import { CurlRuntime } from "./runtimes/curl.ts";
import { PythonRequestsRuntime } from "./runtimes/python.ts";
import { GoHTTPRuntime } from "./runtimes/go.ts";
import { ReqwestRuntime } from "./runtimes/rust.ts";
import { DotnetHTTPRuntime } from "./runtimes/dotnet.ts";
import { detectRuntimes, logAvailability } from "./detect.ts";

const packageJSON = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf-8"));

const availability = await detectRuntimes();
logAvailability(availability);

const server = new McpServer({
  name: packageJSON.name,
  version: packageJSON.version,
});

const allRuntimes: Record<string, { handler: RuntimeHandler; description: string }> = {
  node_fetch: { handler: new FetchRuntime(), description: "Node.js fetch" },
  curl: { handler: new CurlRuntime(), description: "curl" },
  python_requests: { handler: new PythonRequestsRuntime(), description: "Python requests" },
  go_http: { handler: new GoHTTPRuntime(), description: "Go net/http" },
  rust_reqwest: { handler: new ReqwestRuntime(), description: "Rust reqwest" },
  dotnet_http: { handler: new DotnetHTTPRuntime(), description: ".NET HttpClient" },
};

const runtimes: Record<string, { handler: RuntimeHandler; description: string }> = {};
for (const [key, value] of Object.entries(allRuntimes)) {
  if (availability[key as keyof typeof availability]) {
    runtimes[key] = value;
  }
}

const methodsWithBody = new Set(["post", "put", "patch"]);

for (const [prefix, runtime] of Object.entries(runtimes)) {
  for (const method of HTTP_METHODS) {
    const toolName = `${prefix}_${method}`;
    const hasBody = methodsWithBody.has(method);

    const inputSchema: Record<string, z.ZodType> = {
      url: z.url("Invalid URL").describe("Request URL"),
      headers: z.record(z.string(), z.string()).optional().describe("Request headers"),
    };

    if (hasBody) {
      inputSchema["body"] = z.string().optional().describe("Request body");
    }

    server.registerTool(
      toolName,
      {
        title: `${method.toUpperCase()} via ${runtime.description}`,
        description: `HTTP ${method.toUpperCase()} request using ${runtime.description}`,
        inputSchema,
      },
      async (parameters) => {
        try {
          const headers = parameters.headers as Record<string, string> | undefined;
          validateHeaders(headers);
          const response = await runtime.handler.execute({
            method: method.toUpperCase(),
            url: parameters.url as string,
            headers,
            body: hasBody ? (parameters.body as string | undefined) : undefined,
          });

          return {
            content: [
              {
                type: "text" as const,
                text: JSON.stringify(response, null, 2),
              },
            ],
          };
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          return {
            content: [{ type: "text" as const, text: JSON.stringify({ error: message, runtime: prefix }) }],
            isError: true,
          };
        }
      },
    );
  }
}

for (const [prefix, runtime] of Object.entries(runtimes)) {
  const toolName = `${prefix}_request`;

  server.registerTool(
    toolName,
    {
      title: `HTTP request via ${runtime.description}`,
      description: `HTTP request using ${runtime.description} with method as parameter`,
      inputSchema: {
        method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]).describe("HTTP method"),
        url: z.url("Invalid URL").describe("Request URL"),
        headers: z.record(z.string(), z.string()).optional().describe("Request headers"),
        body: z.string().optional().describe("Request body (POST, PUT, PATCH only)"),
      },
    },
    async (parameters) => {
      try {
        const method = parameters.method as string;
        const headers = parameters.headers as Record<string, string> | undefined;
        validateHeaders(headers);
        const response = await runtime.handler.execute({
          method,
          url: parameters.url as string,
          headers,
          body: parameters.body as string | undefined,
        });

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(response, null, 2),
            },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text" as const, text: `Error: ${message}` }],
          isError: true,
        };
      }
    },
  );
}

const transport = new StdioServerTransport();
await server.connect(transport);
