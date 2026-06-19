import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { DotnetHTTPRuntime } from "../../sources/runtimes/dotnet.ts";
import { startServer, USER_COUNT, type TestServer } from "./server.ts";

const runtime = new DotnetHTTPRuntime();
let server: TestServer;

before(async () => { server = await startServer(14006); });
after(async () => { await server.stop(); });

describe("DotnetHTTPRuntime (integration)", () => {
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
      body: JSON.stringify({ id: "10005", name: "Dotnet User", email: "dotnet@example.com", role: "viewer" }),
    });
    assert.equal(response.status, 201);
  });

  it("PUT /users/10005 should replace", async () => {
    const response = await runtime.execute({
      method: "PUT",
      url: `${server.baseURL}/users/10005`,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "10005", name: "Dotnet Updated", email: "dotnet@example.com", role: "admin" }),
    });
    assert.equal(response.status, 200);
  });

  it("DELETE /users/10005 should delete", async () => {
    const response = await runtime.execute({ method: "DELETE", url: `${server.baseURL}/users/10005` });
    assert.equal(response.status, 200);
  });

  it("HEAD /users should return empty body", async () => {
    const response = await runtime.execute({ method: "HEAD", url: `${server.baseURL}/users` });
    assert.equal(response.status, 200);
    assert.equal(response.body, "");
  });
});
