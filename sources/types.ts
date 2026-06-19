export interface HTTPRequest {
  method: string;
  url: string;
  headers?: Record<string, string>;
  body?: string;
}

export interface HTTPResponse {
  status: number;
  headers: Record<string, string>;
  body: string;
}

export const HTTP_METHODS = ["get", "post", "put", "patch", "delete", "head", "options"] as const;

export type HTTPMethod = (typeof HTTP_METHODS)[number];

export interface RuntimeHandler {
  execute(request: HTTPRequest): Promise<HTTPResponse>;
}

const VALID_HEADER_NAME = /^[\w\-]+$/;
const INVALID_HEADER_VALUE = /[\r\n]/;

export function validateHeaders(headers?: Record<string, string>): void {
  if (!headers) return;
  for (const [name, value] of Object.entries(headers)) {
    if (!VALID_HEADER_NAME.test(name)) {
      throw new Error(`Invalid header name: ${name}`);
    }
    if (INVALID_HEADER_VALUE.test(value)) {
      throw new Error(`Invalid header value for ${name}: contains newline`);
    }
  }
}
