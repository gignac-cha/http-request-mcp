import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { GoHTTPRuntime } from "../../sources/runtimes/go.ts";
import { startServer, USER_COUNT, type TestServer } from "./server.ts";

const runtime = new GoHTTPRuntime();
let server: TestServer;

before(async () => { server = await startServer(14004); });
after(async () => { await server.stop(); });

describe("GoHTTPRuntime (integration)", () => {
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
      body: JSON.stringify({ id: "10003", name: "Go User", email: "go@example.com", role: "viewer" }),
    });
    assert.equal(response.status, 201);
  });

  it("PUT /users/10003 should replace", async () => {
    const response = await runtime.execute({
      method: "PUT",
      url: `${server.baseURL}/users/10003`,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "10003", name: "Go Updated", email: "go@example.com", role: "admin" }),
    });
    assert.equal(response.status, 200);
  });

  it("DELETE /users/10003 should delete", async () => {
    const response = await runtime.execute({ method: "DELETE", url: `${server.baseURL}/users/10003` });
    assert.equal(response.status, 200);
  });

  it("HEAD /users should return empty body", async () => {
    const response = await runtime.execute({ method: "HEAD", url: `${server.baseURL}/users` });
    assert.equal(response.status, 200);
    assert.equal(response.body, "");
  });
});
