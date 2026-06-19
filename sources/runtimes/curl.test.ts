import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseCurlOutput } from "./curl.ts";

describe("CurlRuntime - parseCurlOutput", () => {
  it("should parse a basic 200 response", () => {
    const output = "HTTP/1.1 200 OK\r\ncontent-type: application/json\r\n\r\n{\"id\":1}";

    const result = parseCurlOutput(output);

    assert.equal(result.status, 200);
    assert.equal(result.headers["content-type"], "application/json");
    assert.equal(result.body, '{"id":1}');
  });

  it("should parse a 404 response", () => {
    const output = "HTTP/1.1 404 Not Found\r\ncontent-type: text/plain\r\n\r\nNot Found";

    const result = parseCurlOutput(output);

    assert.equal(result.status, 404);
    assert.equal(result.body, "Not Found");
  });

  it("should parse a 201 response with empty body", () => {
    const output = "HTTP/1.1 201 Created\r\nlocation: /api/1\r\n\r\n";

    const result = parseCurlOutput(output);

    assert.equal(result.status, 201);
    assert.equal(result.headers["location"], "/api/1");
    assert.equal(result.body, "");
  });

  it("should parse multiple headers", () => {
    const output = "HTTP/1.1 200 OK\r\ncontent-type: application/json\r\nx-custom: hello\r\ncache-control: no-cache\r\n\r\n{}";

    const result = parseCurlOutput(output);

    assert.equal(result.headers["content-type"], "application/json");
    assert.equal(result.headers["x-custom"], "hello");
    assert.equal(result.headers["cache-control"], "no-cache");
  });

  it("should handle body with newlines", () => {
    const output = "HTTP/1.1 200 OK\r\ncontent-type: text/plain\r\n\r\nline1\nline2\nline3";

    const result = parseCurlOutput(output);

    assert.equal(result.status, 200);
    assert.equal(result.body, "line1\nline2\nline3");
  });

  it("should handle 301 redirect response", () => {
    const output = "HTTP/1.1 301 Moved Permanently\r\nlocation: /new\r\n\r\n";

    const result = parseCurlOutput(output);

    assert.equal(result.status, 301);
    assert.equal(result.headers["location"], "/new");
    assert.equal(result.body, "");
  });

  it("should parse last response in redirect chain (-L)", () => {
    const output = "HTTP/1.1 301 Moved\r\nlocation: /new\r\n\r\nHTTP/1.1 200 OK\r\ncontent-type: text/html\r\n\r\n<html></html>";

    const result = parseCurlOutput(output);

    assert.equal(result.status, 200);
    assert.equal(result.headers["content-type"], "text/html");
    assert.equal(result.body, "<html></html>");
  });

  it("should parse last response in multi-hop redirect chain", () => {
    const output = "HTTP/1.1 301 Moved\r\nlocation: /a\r\n\r\nHTTP/1.1 302 Found\r\nlocation: /b\r\n\r\nHTTP/1.1 200 OK\r\ncontent-type: application/json\r\n\r\n{\"ok\":true}";

    const result = parseCurlOutput(output);

    assert.equal(result.status, 200);
    assert.equal(result.body, '{"ok":true}');
  });

  it("should parse a 204 No Content", () => {
    const output = "HTTP/1.1 204 No Content\r\n\r\n";

    const result = parseCurlOutput(output);

    assert.equal(result.status, 204);
    assert.equal(result.body, "");
  });

  it("should parse 500 error response", () => {
    const output = "HTTP/1.1 500 Internal Server Error\r\ncontent-type: application/json\r\n\r\n{\"error\":\"something broke\"}";

    const result = parseCurlOutput(output);

    assert.equal(result.status, 500);
    assert.equal(result.body, '{"error":"something broke"}');
  });
});
