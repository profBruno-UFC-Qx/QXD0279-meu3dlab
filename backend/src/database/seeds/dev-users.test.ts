import assert from "node:assert/strict";
import { describe, it } from "node:test";
import request from "supertest";
import { PasswordHasher } from "../../shared/utils/password.ts";
import { buildTestApp, type TestApp } from "../../test/build-test-app.ts";
import { DEV_USERS, seedDevUsers } from "./dev-users.ts";

const admin = { email: "admin@meu3dlab.test", password: "admin" };

async function seededApp(
  envOverrides: Parameters<typeof buildTestApp>[0] = {},
): Promise<TestApp> {
  const ctx = buildTestApp(envOverrides);
  await seedDevUsers(
    ctx.usersRepository.asUsersRepository(),
    new PasswordHasher(4),
  );
  return ctx;
}

describe("dev users seed", (): void => {
  it("creates every dev user once and is idempotent", async (): Promise<void> => {
    const ctx = buildTestApp();
    const repository = ctx.usersRepository.asUsersRepository();

    assert.equal(
      await seedDevUsers(repository, new PasswordHasher(4)),
      DEV_USERS.length,
    );
    assert.equal(await seedDevUsers(repository, new PasswordHasher(4)), 0);
    assert.deepEqual(
      ctx.usersRepository.users.map(
        (user): string => `${user.username}:${user.role}`,
      ),
      ["user:user", "admin:admin"],
    );
  });

  it("lets the dev admin log in outside production", async (): Promise<void> => {
    const ctx = await seededApp();

    const login = await request(ctx.app).post("/auth/login").send(admin);
    assert.equal(login.status, 200);
    assert.equal(login.body.user.role, "admin");

    const users = await request(ctx.app)
      .get("/users")
      .set("Authorization", `Bearer ${login.body.token}`);
    assert.equal(users.status, 200);

    const user = await request(ctx.app)
      .post("/auth/login")
      .send({ email: "user@meu3dlab.test", password: "user" });
    assert.equal(user.status, 200);
    assert.equal(user.body.user.role, "user");
  });

  it("blocks dev users from logging in in production", async (): Promise<void> => {
    const ctx = await seededApp({ NODE_ENV: "production" });

    const login = await request(ctx.app).post("/auth/login").send(admin);
    assert.equal(login.status, 401);
    assert.equal(login.body.message, "Invalid email or password");
  });
});
