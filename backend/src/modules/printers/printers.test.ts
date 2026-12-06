import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { buildTestApp, type TestApp } from "../../test/build-test-app.ts";
import type { NewPrinter } from "./printers.model.ts";

type PrinterBody = {
  id: string;
  name: string;
  price: number;
  available: boolean;
  owner: Record<string, unknown>;
};

function names(body: { data: PrinterBody[] }): string[] {
  return body.data.map((printer: PrinterBody): string => printer.name);
}

describe("printers module", (): void => {
  let ctx: TestApp;
  let ownerId: string;

  beforeEach(async (): Promise<void> => {
    ctx = buildTestApp();
    const owner = await ctx.usersRepository.create({
      username: "owner",
      email: "owner@example.com",
      phone: "85912345678",
      passwordHash: "hash",
      role: "user",
    });
    ownerId = owner.id;
    const printers: Omit<NewPrinter, "ownerId" | "description" | "photoUrl">[] =
      [
        {
          name: "Ender Centro",
          model: "Creality Ender 3",
          price: 8,
          available: true,
        },
        { name: "Oficina", model: "Prusa MK4", price: 15, available: true },
        {
          name: "Resina",
          model: "Anycubic Photon",
          price: 20,
          available: false,
        },
        { name: "Rápida", model: "Bambu Lab P1S", price: 25, available: true },
      ];
    for (const printer of printers) {
      await ctx.printersRepository.create({
        ...printer,
        ownerId: owner.id,
        description: null,
        photoUrl: null,
      });
    }
  });

  it("lists printers publicly, paginated, without owner private fields", async (): Promise<void> => {
    const res = await request(ctx.app).get("/printers?page=2&pageSize=3");

    assert.equal(res.status, 200);
    assert.equal(res.body.total, 4);
    assert.equal(res.body.page, 2);
    assert.equal(res.body.pageSize, 3);
    assert.equal(res.body.data.length, 1);
    assert.deepEqual(Object.keys(res.body.data[0].owner).sort(), [
      "id",
      "username",
    ]);
  });

  it("sorts by newest by default and by price when asked", async (): Promise<void> => {
    const newest = await request(ctx.app).get("/printers");
    assert.deepEqual(names(newest.body), [
      "Rápida",
      "Resina",
      "Oficina",
      "Ender Centro",
    ]);

    const cheap = await request(ctx.app).get("/printers?sort=price_asc");
    assert.deepEqual(names(cheap.body), [
      "Ender Centro",
      "Oficina",
      "Resina",
      "Rápida",
    ]);

    const expensive = await request(ctx.app).get("/printers?sort=price_desc");
    assert.deepEqual(names(expensive.body), [
      "Rápida",
      "Resina",
      "Oficina",
      "Ender Centro",
    ]);
  });

  it("searches name or model, case-insensitive", async (): Promise<void> => {
    const byModel = await request(ctx.app).get("/printers?q=PRUSA");
    assert.deepEqual(names(byModel.body), ["Oficina"]);

    const byName = await request(ctx.app).get("/printers?q=ender");
    assert.deepEqual(names(byName.body), ["Ender Centro"]);
  });

  it("filters by availability", async (): Promise<void> => {
    const available = await request(ctx.app).get("/printers?available=true");
    assert.equal(available.body.total, 3);
    assert.ok(
      available.body.data.every(
        (printer: PrinterBody): boolean => printer.available,
      ),
    );

    const busy = await request(ctx.app).get("/printers?available=false");
    assert.deepEqual(names(busy.body), ["Resina"]);
  });

  it("returns one printer by id with only public owner fields", async (): Promise<void> => {
    const list = await request(ctx.app).get("/printers?q=prusa");
    const id: string = list.body.data[0].id;
    const res = await request(ctx.app).get(`/printers/${id}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.id, id);
    assert.equal(res.body.name, "Oficina");
    assert.equal(res.body.price, 15);
    assert.deepEqual(res.body.owner, { id: ownerId, username: "owner" });
  });

  it("returns 404 for an unknown printer and 400 for a non-uuid id", async (): Promise<void> => {
    const missing = await request(ctx.app).get(`/printers/${randomUUID()}`);
    assert.equal(missing.status, 404);
    assert.equal(missing.body.message, "Printer not found");

    assert.equal((await request(ctx.app).get("/printers/abc")).status, 400);
    assert.equal((await request(ctx.app).get("/printers/123")).status, 400);
  });

  it("rejects an invalid query with 400", async (): Promise<void> => {
    assert.equal(
      (await request(ctx.app).get("/printers?sort=cheapest")).status,
      400,
    );
    assert.equal((await request(ctx.app).get("/printers?page=0")).status, 400);
    assert.equal(
      (await request(ctx.app).get("/printers?available=maybe")).status,
      400,
    );
  });
});
