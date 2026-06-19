import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validateHeaders } from "./types.ts";

describe("validateHeaders", () => {
  it("should accept valid headers", () => {
    assert.doesNotThrow(() => {
      validateHeaders({ "Content-Type": "application/json", "X-Custom": "value" });
    });
  });

  it("should accept undefined headers", () => {
    assert.doesNotThrow(() => {
      validateHeaders(undefined);
    });
  });

  it("should reject header name with spaces", () => {
    assert.throws(
      () => validateHeaders({ "Invalid Header": "value" }),
      /Invalid header name/,
    );
  });

  it("should reject header name with colon", () => {
    assert.throws(
      () => validateHeaders({ "Bad:Name": "value" }),
      /Invalid header name/,
    );
  });

  it("should reject header value with newline", () => {
    assert.throws(
      () => validateHeaders({ "X-Test": "value\r\nInjected: header" }),
      /contains newline/,
    );
  });

  it("should reject header value with carriage return", () => {
    assert.throws(
      () => validateHeaders({ "X-Test": "value\rinjection" }),
      /contains newline/,
    );
  });

  it("should accept header with hyphen and underscore", () => {
    assert.doesNotThrow(() => {
      validateHeaders({ "X-My_Header": "ok" });
    });
  });
});
