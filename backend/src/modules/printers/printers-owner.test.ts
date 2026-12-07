import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { beforeEach, describe, it } from "node:test";
import request from "supertest";
import { buildTestApp, type TestApp } from "../../test/build-test-app.ts";

type PrinterBody = {
  id: string;
  name: string;
  owner: { id: string; username: string };
};

const input = {
  name: "Oficina",
  model: "Prusa MK4",
  description: "PLA and PETG, 0.4 mm nozzle",
  price: 15,
  photoUrl: "https://example.com/prusa.jpg",
  available: true,
};

async function registerAndGetToken(
  ctx: TestApp,
  username: string,
): Promise<string> {
  const res = await request(ctx.app)
    .post("/auth/register")
    .send({
      username,
      email: `${username}@example.com`,
      phone: "85912345678",
      password: "secret123",
    });
  return `Bearer ${res.body.token}`;
}

function names(body: { data: PrinterBody[] }): string[] {
  return body.data.map((printer: PrinterBody): string => printer.name);
}

describe("printers owner routes", (): void => {
  let ctx: TestApp;
  let alice: string;
  let bob: string;

  beforeEach(async (): Promise<void> => {
    ctx = buildTestApp();
    alice = await registerAndGetToken(ctx, "alice");
    bob = await registerAndGetToken(ctx, "bob");
  });

  async function createAs(
    token: string,
    body: object = input,
  ): Promise<PrinterBody> {
    const res = await request(ctx.app)
      .post("/printers")
      .set("Authorization", token)
      .send(body);
    assert.equal(res.status, 201);
    return res.body;
  }

  it("creates a printer owned by the logged-in user", async (): Promise<void> => {
    const res = await request(ctx.app)
      .post("/printers")
      .set("Authorization", alice)
      .send(input);

    assert.equal(res.status, 201);
    assert.equal(res.body.name, "Oficina");
    assert.equal(res.body.owner.username, "alice");
    assert.equal(
      (await request(ctx.app).get(`/printers/${res.body.id}`)).status,
      200,
    );
  });

  it("defaults description and photoUrl to null and available to true", async (): Promise<void> => {
    const { name, model, price } = input;
    const res = await request(ctx.app)
      .post("/printers")
      .set("Authorization", alice)
      .send({ name, model, price });

    assert.equal(res.status, 201);
    assert.equal(res.body.description, null);
    assert.equal(res.body.photoUrl, null);
    assert.equal(res.body.available, true);
  });

  it("lets the owner remove the description", async (): Promise<void> => {
    const printer = await createAs(alice);
    const res = await request(ctx.app)
      .put(`/printers/${printer.id}`)
      .set("Authorization", alice)
      .send({ ...input, description: null });

    assert.equal(res.status, 200);
    assert.equal(res.body.description, null);
  });

  it("requires authentication to create", async (): Promise<void> => {
    assert.equal(
      (await request(ctx.app).post("/printers").send(input)).status,
      401,
    );
  });

  it("rejects an invalid body with 400", async (): Promise<void> => {
    const post = (body: object): request.Test =>
      request(ctx.app).post("/printers").set("Authorization", alice).send(body);

    assert.equal((await post({ ...input, name: "  " })).status, 400);
    assert.equal((await post({ ...input, price: -1 })).status, 400);
    assert.equal((await post({ ...input, description: "  " })).status, 400);
    assert.equal(
      (await post({ ...input, description: "a".repeat(2001) })).status,
      400,
    );
    assert.equal((await post({ ...input, photoUrl: "not a url" })).status, 400);
  });

  it("rejects a second printer with the same name for the same owner", async (): Promise<void> => {
    await createAs(alice);

    const again = await request(ctx.app)
      .post("/printers")
      .set("Authorization", alice)
      .send(input);
    assert.equal(again.status, 409);

    // Another owner can use the same name.
    await createAs(bob);
  });

  it("lists only my printers, newest first", async (): Promise<void> => {
    await createAs(alice);
    await createAs(alice, { ...input, name: "Resina" });
    await createAs(bob, { ...input, name: "Do Bob" });

    const res = await request(ctx.app)
      .get("/me/printers")
      .set("Authorization", alice);
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 2);
    assert.deepEqual(names(res.body), ["Resina", "Oficina"]);

    assert.equal((await request(ctx.app).get("/me/printers")).status, 401);
  });

  it("sorts my printers by a column in both directions", async (): Promise<void> => {
    await createAs(alice, { ...input, name: "Oficina", price: 15 });
    await createAs(alice, { ...input, name: "Ender", price: 8 });
    await createAs(alice, { ...input, name: "Bambu", price: 25 });

    async function sorted(query: string): Promise<string[]> {
      const res = await request(ctx.app)
        .get(`/me/printers${query}`)
        .set("Authorization", alice);
      assert.equal(res.status, 200);
      return names(res.body);
    }

    assert.deepEqual(await sorted("?sortBy=price"), [
      "Ender",
      "Oficina",
      "Bambu",
    ]);
    assert.deepEqual(await sorted("?sortBy=price&order=desc"), [
      "Bambu",
      "Oficina",
      "Ender",
    ]);
    assert.deepEqual(await sorted("?sortBy=name"), [
      "Bambu",
      "Ender",
      "Oficina",
    ]);
    // No sortBy: back to newest first.
    assert.deepEqual(await sorted(""), ["Bambu", "Ender", "Oficina"]);

    const invalid = await request(ctx.app)
      .get("/me/printers?sortBy=ownerId")
      .set("Authorization", alice);
    assert.equal(invalid.status, 400);
  });

  it("lets the owner update a printer", async (): Promise<void> => {
    const printer = await createAs(alice);

    const res = await request(ctx.app)
      .put(`/printers/${printer.id}`)
      .set("Authorization", alice)
      .send({ ...input, price: 20, available: false });

    assert.equal(res.status, 200);
    assert.equal(res.body.price, 20);
    assert.equal(res.body.available, false);
    assert.equal(res.body.owner.username, "alice");
  });

  it("rejects updates from other users, unknown ids and name clashes", async (): Promise<void> => {
    const printer = await createAs(alice);
    await createAs(alice, { ...input, name: "Resina" });
    const put = (
      id: string,
      token: string,
      body: object = input,
    ): request.Test =>
      request(ctx.app)
        .put(`/printers/${id}`)
        .set("Authorization", token)
        .send(body);

    assert.equal((await put(printer.id, bob)).status, 403);
    assert.equal((await put(randomUUID(), alice)).status, 404);
    assert.equal(
      (await put(printer.id, alice, { ...input, name: "Resina" })).status,
      409,
    );
    // Keeping its own name is not a clash.
    assert.equal((await put(printer.id, alice)).status, 200);
  });

  it("soft-deletes a printer so it disappears everywhere", async (): Promise<void> => {
    const printer = await createAs(alice);

    assert.equal(
      (
        await request(ctx.app)
          .delete(`/printers/${printer.id}`)
          .set("Authorization", bob)
      ).status,
      403,
    );

    const res = await request(ctx.app)
      .delete(`/printers/${printer.id}`)
      .set("Authorization", alice);
    assert.equal(res.status, 204);

    assert.equal(
      (await request(ctx.app).get(`/printers/${printer.id}`)).status,
      404,
    );
    assert.equal((await request(ctx.app).get("/printers")).body.total, 0);
    assert.equal(
      (await request(ctx.app).get("/me/printers").set("Authorization", alice))
        .body.total,
      0,
    );
    assert.equal(
      (
        await request(ctx.app)
          .delete(`/printers/${printer.id}`)
          .set("Authorization", alice)
      ).status,
      404,
    );
    // The row is kept for history.
    assert.equal(ctx.printersRepository.printers.length, 1);

    // Its name is free again.
    await createAs(alice);
  });
});
