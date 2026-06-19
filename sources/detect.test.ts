import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { detectRuntimes } from "./detect.ts";

describe("detectRuntimes", () => {
  it("should return an object with all runtime keys", async () => {
    const availability = await detectRuntimes();

    assert.equal(typeof availability.node_fetch, "boolean");
    assert.equal(typeof availability.curl, "boolean");
    assert.equal(typeof availability.python_requests, "boolean");
    assert.equal(typeof availability.go_http, "boolean");
    assert.equal(typeof availability.rust_reqwest, "boolean");
    assert.equal(typeof availability.dotnet_http, "boolean");
  });

  it("should always report node_fetch as available", async () => {
    const availability = await detectRuntimes();
    assert.equal(availability.node_fetch, true);
  });

  it("should detect curl on this system", async () => {
    const availability = await detectRuntimes();
    assert.equal(availability.curl, true);
  });
});
