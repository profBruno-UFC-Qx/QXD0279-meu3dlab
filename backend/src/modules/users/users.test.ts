import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { beforeEach, describe, it } from "node:test";
import request from "supertest";
import { buildTestApp, type TestApp } from "../../test/build-test-app.ts";

type UserBody = { id: string; username: string; printersCount: number };

const printer = {
  model: "Prusa MK4",
  description: "PLA and PETG, 0.4 mm nozzle",
  price: 15,
};

async function register(ctx: TestApp, username: string): Promise<string> {
  const res = await request(ctx.app)
    .post("/auth/register")
    .send({
      username,
      email: `${username}@example.com`,
      phone: "85912345678",
      password: "secret123",
    });
  assert.equal(res.status, 201);
  return `Bearer ${res.body.token}`;
}

/** Turns an existing user into an admin and returns a fresh token with the new role. */
async function promoteToAdmin(ctx: TestApp, username: string): Promise<string> {
  const stored = ctx.usersRepository.users.find(
    (user: { username: string }): boolean => user.username === username,
  );
  assert.ok(stored);
  stored.role = "admin";
  const res = await request(ctx.app)
    .post("/auth/login")
    .send({ email: stored.email, password: "secret123" });
  return `Bearer ${res.body.token}`;
}

async function createPrinter(
  ctx: TestApp,
  token: string,
  name: string,
): Promise<string> {
  const res = await request(ctx.app)
    .post("/printers")
    .set("Authorization", token)
    .send({ ...printer, name });
  assert.equal(res.status, 201);
  return res.body.id;
}

function usernames(body: { data: UserBody[] }): string[] {
  return body.data.map((user: UserBody): string => user.username);
}

describe("admin users routes", (): void => {
  let ctx: TestApp;
  let admin: string;
  let carla: string;
  let bruno: string;

  beforeEach(async (): Promise<void> => {
    ctx = buildTestApp();
    await register(ctx, "admin");
    carla = await register(ctx, "carla");
    bruno = await register(ctx, "bruno");
    admin = await promoteToAdmin(ctx, "admin");
  });

  it("allows only admins", async (): Promise<void> => {
    const id = ctx.usersRepository.users[0]?.id ?? "";
    for (const path of ["/users", `/users/${id}/printers`]) {
      assert.equal((await request(ctx.app).get(path)).status, 401);
      const asUser = await request(ctx.app)
        .get(path)
        .set("Authorization", carla);
      assert.equal(asUser.status, 403);
    }
  });

  it("counts each user's live printers", async (): Promise<void> => {
    await createPrinter(ctx, carla, "Oficina");
    await createPrinter(ctx, carla, "Resina");
    const removed = await createPrinter(ctx, carla, "Antiga");
    await request(ctx.app)
      .delete(`/printers/${removed}`)
      .set("Authorization", carla);

    const res = await request(ctx.app)
      .get("/users")
      .set("Authorization", admin);
    assert.equal(res.status, 200);
    const counts = Object.fromEntries(
      res.body.data.map((user: UserBody): [string, number] => [
        user.username,
        user.printersCount,
      ]),
    );
    assert.deepEqual(counts, { admin: 0, carla: 2, bruno: 0 });
  });

  it("sorts by a column in both directions, or keeps the default order", async (): Promise<void> => {
    await createPrinter(ctx, bruno, "Oficina");
    await createPrinter(ctx, carla, "Oficina");
    await createPrinter(ctx, carla, "Resina");

    async function sorted(query: string): Promise<string[]> {
      const res = await request(ctx.app)
        .get(`/users${query}`)
        .set("Authorization", admin);
      assert.equal(res.status, 200);
      return usernames(res.body);
    }

    assert.deepEqual(await sorted(""), ["admin", "carla", "bruno"]);
    assert.deepEqual(await sorted("?sortBy=username"), [
      "admin",
      "bruno",
      "carla",
    ]);
    assert.deepEqual(await sorted("?sortBy=username&order=desc"), [
      "carla",
      "bruno",
      "admin",
    ]);
    assert.deepEqual(await sorted("?sortBy=printersCount&order=desc"), [
      "carla",
      "bruno",
      "admin",
    ]);

    const invalid = await request(ctx.app)
      .get("/users?sortBy=passwordHash")
      .set("Authorization", admin);
    assert.equal(invalid.status, 400);
  });

  it("lists one user's printers, or 404 for an unknown user", async (): Promise<void> => {
    await createPrinter(ctx, carla, "Oficina");
    await createPrinter(ctx, bruno, "Do Bruno");
    const carlaId =
      ctx.usersRepository.users.find(
        (user: { username: string }): boolean => user.username === "carla",
      )?.id ?? "";

    const res = await request(ctx.app)
      .get(`/users/${carlaId}/printers`)
      .set("Authorization", admin);
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 1);
    assert.equal(res.body.data[0].name, "Oficina");

    const unknown = await request(ctx.app)
      .get(`/users/${randomUUID()}/printers`)
      .set("Authorization", admin);
    assert.equal(unknown.status, 404);
  });
});
