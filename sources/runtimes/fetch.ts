import type { HTTPRequest, HTTPResponse, RuntimeHandler } from "../types.ts";

const REQUEST_TIMEOUT = 30000;
const MAX_RESPONSE_SIZE = 10 * 1024 * 1024; // 10MB

export class FetchRuntime implements RuntimeHandler {
  async execute(request: HTTPRequest): Promise<HTTPResponse> {
    const response = await fetch(request.url, {
      method: request.method.toUpperCase(),
      headers: request.headers,
      body: request.method.toUpperCase() === "GET" || request.method.toUpperCase() === "HEAD"
        ? undefined
        : request.body,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
    });

    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });

    const body = await response.text();

    if (body.length > MAX_RESPONSE_SIZE) {
      throw new Error(`Response exceeded ${MAX_RESPONSE_SIZE} bytes`);
    }

    return {
      status: response.status,
      headers,
      body,
    };
  }
}
