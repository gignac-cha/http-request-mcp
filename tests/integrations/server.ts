import { createServer, type Server, type IncomingMessage, type ServerResponse } from "node:http";

const ROLES = ["admin", "editor", "viewer"] as const;
const DOMAINS = ["example.com", "test.org", "demo.io"] as const;

function generateUsers(count: number): Record<string, unknown>[] {
  return Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    name: `User ${index + 1}`,
    email: `user${index + 1}@${DOMAINS[index % DOMAINS.length]}`,
    role: ROLES[index % ROLES.length],
    age: 20 + (index % 40),
    active: index % 3 !== 0,
  }));
}

function generatePosts(count: number, userCount: number): Record<string, unknown>[] {
  return Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    userId: String((index % userCount) + 1),
    title: `Post Title ${index + 1}`,
    body: `This is the body of post number ${index + 1}. It contains enough text to simulate real content.`,
    tags: [`tag${(index % 5) + 1}`, `tag${(index % 7) + 1}`],
    createdAt: new Date(2026, 0, 1 + index).toISOString(),
  }));
}

function generateComments(count: number, postCount: number, userCount: number): Record<string, unknown>[] {
  return Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    postId: String((index % postCount) + 1),
    userId: String((index % userCount) + 1),
    body: `Comment ${index + 1} on the post.`,
    createdAt: new Date(2026, 0, 1 + index).toISOString(),
  }));
}

export const USER_COUNT = 100;
export const POST_COUNT = 200;
export const COMMENT_COUNT = 500;

function readBody(request: IncomingMessage): Promise<string> {
  return new Promise((resolve) => {
    let data = "";
    request.on("data", (chunk: Buffer) => { data += chunk.toString(); });
    request.on("end", () => resolve(data));
  });
}

function sendJSON(response: ServerResponse, status: number, data: unknown): void {
  const body = JSON.stringify(data);
  response.writeHead(status, {
    "content-type": "application/json",
    "content-length": Buffer.byteLength(body).toString(),
    "x-test-header": "hello",
  });
  response.end(body);
}

function createHandler(port: number, store: Record<string, Record<string, unknown>[]>) {
  return async function handler(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const url = new URL(request.url ?? "/", `http://localhost:${port}`);
    const parts = url.pathname.split("/").filter(Boolean);
    const collection = parts[0];
    const id = parts[1];
    const method = request.method ?? "GET";

    if (!collection || !store[collection]) {
      sendJSON(response, 404, { error: "not found" });
      return;
    }

    const items = store[collection]!;

    if (method === "GET") {
      if (id) {
        const item = items.find((item) => item["id"] === id);
        if (!item) { sendJSON(response, 404, { error: "not found" }); return; }
        sendJSON(response, 200, item);
      } else {
        sendJSON(response, 200, items);
      }
      return;
    }

    if (method === "HEAD") {
      response.writeHead(200, { "content-type": "application/json", "x-test-header": "hello" });
      response.end();
      return;
    }

    if (method === "POST") {
      const body = await readBody(request);
      const item = JSON.parse(body) as Record<string, unknown>;
      items.push(item);
      sendJSON(response, 201, item);
      return;
    }

    if (method === "PUT" && id) {
      const body = await readBody(request);
      const replacement = JSON.parse(body) as Record<string, unknown>;
      const index = items.findIndex((item) => item["id"] === id);
      if (index === -1) { sendJSON(response, 404, { error: "not found" }); return; }
      items[index] = replacement;
      sendJSON(response, 200, replacement);
      return;
    }

    if (method === "PATCH" && id) {
      const body = await readBody(request);
      const patch = JSON.parse(body) as Record<string, unknown>;
      const index = items.findIndex((item) => item["id"] === id);
      if (index === -1) { sendJSON(response, 404, { error: "not found" }); return; }
      items[index] = { ...items[index], ...patch };
      sendJSON(response, 200, items[index]!);
      return;
    }

    if (method === "DELETE" && id) {
      const index = items.findIndex((item) => item["id"] === id);
      if (index === -1) { sendJSON(response, 404, { error: "not found" }); return; }
      const deleted = items.splice(index, 1)[0];
      sendJSON(response, 200, deleted!);
      return;
    }

    if (method === "OPTIONS") {
      response.writeHead(204, { "allow": "GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS", "content-length": "0" });
      response.end();
      return;
    }

    sendJSON(response, 405, { error: "method not allowed" });
  };
}

export interface TestServer {
  baseURL: string;
  stop(): Promise<void>;
}

export async function startServer(port: number): Promise<TestServer> {
  const store = {
    users: generateUsers(USER_COUNT),
    posts: generatePosts(POST_COUNT, USER_COUNT),
    comments: generateComments(COMMENT_COUNT, POST_COUNT, USER_COUNT),
  };

  const handler = createHandler(port, store);

  const httpServer: Server = await new Promise((resolve) => {
    const server = createServer((request, response) => {
      handler(request, response).catch((error) => {
        sendJSON(response, 500, { error: String(error) });
      });
    });
    server.listen(port, () => resolve(server));
  });

  return {
    baseURL: `http://localhost:${port}`,
    async stop() {
      await new Promise<void>((resolve) => {
        httpServer.close(() => resolve());
      });
    },
  };
}
