import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { ReqwestRuntime } from "../../sources/runtimes/rust.ts";
import { startServer, USER_COUNT, type TestServer } from "./server.ts";

const runtime = new ReqwestRuntime();
let server: TestServer;

before(async () => { server = await startServer(14005); });
after(async () => { await server.stop(); });

describe("ReqwestRuntime (integration)", () => {
  it("GET /users should return all users", async () => {
    const response = await runtime.execute({ method: "GET", url: `${server.baseURL}/users` });
    assert.equal(response.status, 200);
    const body = JSON.parse(response.body);
    assert.equal(body.length, USER_COUNT);
  });

  it("POST /users should create a user", async () => {
    const response = await runtime.execute({
      method: "POST",
      url: `${server.baseURL}/users`,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "10004", name: "Rust User", email: "rust@example.com", role: "viewer" }),
    });
    assert.equal(response.status, 201);
  });

  it("PUT /users/10004 should replace", async () => {
    const response = await runtime.execute({
      method: "PUT",
      url: `${server.baseURL}/users/10004`,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "10004", name: "Rust Updated", email: "rust@example.com", role: "admin" }),
    });
    assert.equal(response.status, 200);
  });

  it("DELETE /users/10004 should delete", async () => {
    const response = await runtime.execute({ method: "DELETE", url: `${server.baseURL}/users/10004` });
    assert.equal(response.status, 200);
  });

  it("HEAD /users should return empty body", async () => {
    const response = await runtime.execute({ method: "HEAD", url: `${server.baseURL}/users` });
    assert.equal(response.status, 200);
    assert.equal(response.body, "");
  });
});
