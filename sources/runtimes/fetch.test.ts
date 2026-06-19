import { describe, it, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { FetchRuntime } from "./fetch.ts";

const runtime = new FetchRuntime();

describe("FetchRuntime", () => {
  beforeEach(() => {
    mock.restoreAll();
  });

  describe("GET", () => {
    it("should perform a basic GET request", async () => {
      mock.method(globalThis, "fetch", async () => new Response('{"id":1}', {
        status: 200,
        headers: { "content-type": "application/json" },
      }));

      const response = await runtime.execute({ method: "GET", url: "http://example.com/api" });

      assert.equal(response.status, 200);
      assert.equal(response.body, '{"id":1}');
      assert.equal(response.headers["content-type"], "application/json");
    });

    it("should send custom headers", async () => {
      let capturedHeaders: HeadersInit | undefined;
      mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
        capturedHeaders = init.headers;
        return new Response("", { status: 200 });
      });

      await runtime.execute({
        method: "GET",
        url: "http://example.com/api",
        headers: { "X-Custom": "value", "Accept": "application/json" },
      });

      assert.deepEqual(capturedHeaders, { "X-Custom": "value", "Accept": "application/json" });
    });

    it("should not send body for GET", async () => {
      let capturedBody: string | undefined;
      mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
        capturedBody = init.body as string | undefined;
        return new Response("", { status: 200 });
      });

      await runtime.execute({ method: "GET", url: "http://example.com/api", body: "ignored" });

      assert.equal(capturedBody, undefined);
    });
  });

  describe("POST", () => {
    it("should send body for POST", async () => {
      let capturedBody: string | undefined;
      mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
        capturedBody = init.body as string | undefined;
        return new Response('{"created":true}', { status: 201 });
      });

      const response = await runtime.execute({
        method: "POST",
        url: "http://example.com/api",
        body: '{"name":"test"}',
      });

      assert.equal(response.status, 201);
      assert.equal(capturedBody, '{"name":"test"}');
    });
  });

  describe("PUT", () => {
    it("should send body for PUT", async () => {
      let capturedMethod: string | undefined;
      let capturedBody: string | undefined;
      mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
        capturedMethod = init.method;
        capturedBody = init.body as string | undefined;
        return new Response("", { status: 200 });
      });

      await runtime.execute({ method: "PUT", url: "http://example.com/api/1", body: "updated" });

      assert.equal(capturedMethod, "PUT");
      assert.equal(capturedBody, "updated");
    });
  });

  describe("PATCH", () => {
    it("should send body for PATCH", async () => {
      let capturedMethod: string | undefined;
      mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
        capturedMethod = init.method;
        return new Response("", { status: 200 });
      });

      await runtime.execute({ method: "PATCH", url: "http://example.com/api/1", body: '{"a":1}' });

      assert.equal(capturedMethod, "PATCH");
    });
  });

  describe("DELETE", () => {
    it("should use DELETE method", async () => {
      let capturedMethod: string | undefined;
      mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
        capturedMethod = init.method;
        return new Response("", { status: 200 });
      });

      await runtime.execute({ method: "DELETE", url: "http://example.com/api/1" });

      assert.equal(capturedMethod, "DELETE");
    });
  });

  describe("HEAD", () => {
    it("should return empty body for HEAD", async () => {
      mock.method(globalThis, "fetch", async () => new Response("", { status: 200 }));

      const response = await runtime.execute({ method: "HEAD", url: "http://example.com/api" });

      assert.equal(response.status, 200);
      assert.equal(response.body, "");
    });
  });

  describe("status codes", () => {
    it("should pass through 404", async () => {
      mock.method(globalThis, "fetch", async () => new Response("Not Found", { status: 404 }));

      const response = await runtime.execute({ method: "GET", url: "http://example.com/missing" });

      assert.equal(response.status, 404);
    });

    it("should pass through 500", async () => {
      mock.method(globalThis, "fetch", async () => new Response("Error", { status: 500 }));

      const response = await runtime.execute({ method: "GET", url: "http://example.com/error" });

      assert.equal(response.status, 500);
    });
  });

  describe("response headers", () => {
    it("should capture all response headers", async () => {
      mock.method(globalThis, "fetch", async () => new Response("", {
        status: 200,
        headers: { "x-custom": "hello", "content-type": "text/plain" },
      }));

      const response = await runtime.execute({ method: "GET", url: "http://example.com/api" });

      assert.equal(response.headers["x-custom"], "hello");
      assert.equal(response.headers["content-type"], "text/plain");
    });
  });
});
