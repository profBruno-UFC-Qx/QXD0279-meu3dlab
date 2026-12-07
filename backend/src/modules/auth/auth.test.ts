import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import request from "supertest";
import { buildTestApp, type TestApp } from "../../test/build-test-app.ts";

const alice = {
  username: "alice",
  email: "alice@example.com",
  phone: "85912345678",
  password: "secret123",
};

describe("auth module", (): void => {
  let ctx: TestApp;

  beforeEach((): void => {
    ctx = buildTestApp();
  });

  it("registers a user and returns a token without the password hash", async (): Promise<void> => {
    const res = await request(ctx.app).post("/auth/register").send(alice);

    assert.equal(res.status, 201);
    assert.equal(typeof res.body.token, "string");
    assert.equal(res.body.user.username, "alice");
    assert.equal(res.body.user.role, "user");
    assert.equal(res.body.user.passwordHash, undefined);
  });

  it("rejects a duplicate email with 409", async (): Promise<void> => {
    await request(ctx.app).post("/auth/register").send(alice);
    const res = await request(ctx.app)
      .post("/auth/register")
      .send({ ...alice, username: "alice2" });

    assert.equal(res.status, 409);
    assert.equal(res.body.message, "Email already in use");
  });

  it("rejects an invalid body with 400", async (): Promise<void> => {
    const res = await request(ctx.app)
      .post("/auth/register")
      .send({ email: "nope" });

    assert.equal(res.status, 400);
    assert.ok(Array.isArray(res.body.issues));
  });

  it("requires a phone with area code and stores only its digits", async (): Promise<void> => {
    const { phone: _phone, ...withoutPhone } = alice;
    for (const body of [
      withoutPhone,
      { ...alice, phone: "12345678" },
      { ...alice, phone: "859123456789" },
      { ...alice, phone: "8591234567a" },
    ]) {
      const res = await request(ctx.app).post("/auth/register").send(body);
      assert.equal(res.status, 400);
    }

    const res = await request(ctx.app)
      .post("/auth/register")
      .send({ ...alice, phone: "(85) 91234-5678" });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.phone, "85912345678");
  });

  it("logs in with the right password and rejects the wrong one", async (): Promise<void> => {
    await request(ctx.app).post("/auth/register").send(alice);

    const ok = await request(ctx.app)
      .post("/auth/login")
      .send({ email: alice.email, password: alice.password });
    assert.equal(ok.status, 200);

    const wrong = await request(ctx.app)
      .post("/auth/login")
      .send({ email: alice.email, password: "wrong-password" });
    assert.equal(wrong.status, 401);

    const unknown = await request(ctx.app)
      .post("/auth/login")
      .send({ email: "ghost@example.com", password: "whatever" });
    assert.equal(unknown.status, 401);
    assert.equal(unknown.body.message, wrong.body.message);
  });

  it("records every successful login, register included", async (): Promise<void> => {
    const { body } = await request(ctx.app).post("/auth/register").send(alice);
    assert.equal(ctx.loginsRepository.logins.length, 1);

    await request(ctx.app)
      .post("/auth/login")
      .send({ email: alice.email, password: alice.password });
    assert.equal(ctx.loginsRepository.logins.length, 2);

    await request(ctx.app)
      .post("/auth/login")
      .send({ email: alice.email, password: "wrong-password" });
    await request(ctx.app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${body.token}`);
    assert.equal(ctx.loginsRepository.logins.length, 2);
    for (const login of ctx.loginsRepository.logins) {
      assert.equal(login.userId, body.user.id);
    }
  });

  it("returns the current user on /auth/me and 401 without a token", async (): Promise<void> => {
    const { body } = await request(ctx.app).post("/auth/register").send(alice);

    const me = await request(ctx.app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${body.token}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.email, alice.email);

    const anonymous = await request(ctx.app).get("/auth/me");
    assert.equal(anonymous.status, 401);
  });

  it("forbids /users for non-admins and allows it for admins", async (): Promise<void> => {
    const { body } = await request(ctx.app).post("/auth/register").send(alice);

    const asUser = await request(ctx.app)
      .get("/users")
      .set("Authorization", `Bearer ${body.token}`);
    assert.equal(asUser.status, 403);

    const stored = ctx.usersRepository.users[0];
    assert.ok(stored);
    stored.role = "admin";
    const login = await request(ctx.app)
      .post("/auth/login")
      .send({ email: alice.email, password: alice.password });

    const asAdmin = await request(ctx.app)
      .get("/users")
      .set("Authorization", `Bearer ${login.body.token}`);
    assert.equal(asAdmin.status, 200);
    assert.equal(asAdmin.body.total, 1);

    const auth = `Bearer ${login.body.token}`;
    const byId = await request(ctx.app)
      .get(`/users/${stored.id}`)
      .set("Authorization", auth);
    assert.equal(byId.status, 200);
    assert.match(
      byId.body.id,
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );

    const invalid = await request(ctx.app)
      .get("/users/not-a-uuid")
      .set("Authorization", auth);
    assert.equal(invalid.status, 400);
  });
});
