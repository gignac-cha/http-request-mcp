import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { FetchRuntime } from "../../sources/runtimes/fetch.ts";
import { startServer, USER_COUNT, type TestServer } from "./server.ts";

const runtime = new FetchRuntime();
let server: TestServer;

before(async () => { server = await startServer(14001); });
after(async () => { await server.stop(); });

describe("FetchRuntime (integration)", () => {
  it("GET /users should return all users", async () => {
    const response = await runtime.execute({ method: "GET", url: `${server.baseURL}/users` });
    assert.equal(response.status, 200);
    const body = JSON.parse(response.body);
    assert.ok(Array.isArray(body));
    assert.equal(body.length, USER_COUNT);
  });

  it("GET /users/1 should return a single user", async () => {
    const response = await runtime.execute({ method: "GET", url: `${server.baseURL}/users/1` });
    assert.equal(response.status, 200);
    const body = JSON.parse(response.body);
    assert.equal(body.name, "User 1");
  });

  it("POST /users should create a user", async () => {
    const response = await runtime.execute({
      method: "POST",
      url: `${server.baseURL}/users`,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "10000", name: "Fetch User", email: "fetch@example.com", role: "viewer" }),
    });
    assert.equal(response.status, 201);
    const body = JSON.parse(response.body);
    assert.equal(body.name, "Fetch User");
  });

  it("PUT /users/10000 should replace the user", async () => {
    const response = await runtime.execute({
      method: "PUT",
      url: `${server.baseURL}/users/10000`,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "10000", name: "Fetch Updated", email: "fetch@example.com", role: "admin" }),
    });
    assert.equal(response.status, 200);
    const body = JSON.parse(response.body);
    assert.equal(body.name, "Fetch Updated");
  });

  it("PATCH /users/10000 should partially update", async () => {
    const response = await runtime.execute({
      method: "PATCH",
      url: `${server.baseURL}/users/10000`,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "editor" }),
    });
    assert.equal(response.status, 200);
    const body = JSON.parse(response.body);
    assert.equal(body.role, "editor");
  });

  it("DELETE /users/10000 should delete the user", async () => {
    const response = await runtime.execute({ method: "DELETE", url: `${server.baseURL}/users/10000` });
    assert.equal(response.status, 200);
  });

  it("HEAD /users should return headers only", async () => {
    const response = await runtime.execute({ method: "HEAD", url: `${server.baseURL}/users` });
    assert.equal(response.status, 200);
    assert.equal(response.body, "");
    assert.equal(response.headers["x-test-header"], "hello");
  });

  it("GET /users/999999 should return 404", async () => {
    const response = await runtime.execute({ method: "GET", url: `${server.baseURL}/users/999999` });
    assert.equal(response.status, 404);
  });

  it("response should include custom headers", async () => {
    const response = await runtime.execute({ method: "GET", url: `${server.baseURL}/users` });
    assert.equal(response.headers["x-test-header"], "hello");
    assert.equal(response.headers["content-type"], "application/json");
  });

  it("OPTIONS /users should return 204 with allow header", async () => {
    const response = await runtime.execute({ method: "OPTIONS", url: `${server.baseURL}/users` });
    assert.equal(response.status, 204);
    assert.ok(response.headers["allow"]?.includes("GET"));
  });

  it("generic request tool should work with method parameter", async () => {
    const getResponse = await runtime.execute({ method: "GET", url: `${server.baseURL}/users/1` });
    assert.equal(getResponse.status, 200);
    const body = JSON.parse(getResponse.body);
    assert.equal(body.name, "User 1");

    const postResponse = await runtime.execute({
      method: "POST",
      url: `${server.baseURL}/users`,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "20000", name: "Generic User", email: "generic@example.com", role: "viewer" }),
    });
    assert.equal(postResponse.status, 201);

    const deleteResponse = await runtime.execute({ method: "DELETE", url: `${server.baseURL}/users/20000` });
    assert.equal(deleteResponse.status, 200);
  });
});
