import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { CurlRuntime } from "../../sources/runtimes/curl.ts";
import { startServer, USER_COUNT, type TestServer } from "./server.ts";

const runtime = new CurlRuntime();
let server: TestServer;

before(async () => { server = await startServer(14002); });
after(async () => { await server.stop(); });

describe("CurlRuntime (integration)", () => {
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
      body: JSON.stringify({ id: "10001", name: "Curl User", email: "curl@example.com", role: "viewer" }),
    });
    assert.equal(response.status, 201);
  });

  it("PUT /users/10001 should replace", async () => {
    const response = await runtime.execute({
      method: "PUT",
      url: `${server.baseURL}/users/10001`,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "10001", name: "Curl Updated", email: "curl@example.com", role: "admin" }),
    });
    assert.equal(response.status, 200);
  });

  it("PATCH /users/10001 should partially update", async () => {
    const response = await runtime.execute({
      method: "PATCH",
      url: `${server.baseURL}/users/10001`,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "editor" }),
    });
    assert.equal(response.status, 200);
  });

  it("DELETE /users/10001 should delete", async () => {
    const response = await runtime.execute({ method: "DELETE", url: `${server.baseURL}/users/10001` });
    assert.equal(response.status, 200);
  });

  it("HEAD /users should return status", async () => {
    const response = await runtime.execute({ method: "HEAD", url: `${server.baseURL}/users` });
    assert.equal(response.status, 200);
  });
});
