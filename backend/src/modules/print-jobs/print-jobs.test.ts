import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { beforeEach, describe, it } from "node:test";
import request, { type Response } from "supertest";
import { buildTestApp, type TestApp } from "../../test/build-test-app.ts";
import type { PrintJob, PrintJobStatus } from "./print-jobs.model.ts";

const OWNER_PHONE = "85911111111";
const CLIENT_PHONE = "85922222222";

const printerInput = { name: "Oficina", model: "Prusa MK4", price: 15 };

describe("print-jobs module", (): void => {
  let ctx: TestApp;
  let owner: string;
  let client: string;
  let stranger: string;
  let printerId: string;

  async function register(username: string, phone: string): Promise<string> {
    const res = await request(ctx.app)
      .post("/auth/register")
      .send({
        username,
        email: `${username}@example.com`,
        phone,
        password: "secret123",
      });
    assert.equal(res.status, 201);
    return `Bearer ${res.body.token}`;
  }

  function hire(token: string, id: string = printerId): Promise<Response> {
    return request(ctx.app)
      .post(`/printers/${id}/jobs`)
      .set("Authorization", token)
      .send({ description: "Phone stand, PLA" })
      .then((res: Response): Response => res);
  }

  function setStatus(
    token: string,
    id: string,
    status: string,
  ): Promise<Response> {
    return request(ctx.app)
      .patch(`/jobs/${id}/status`)
      .set("Authorization", token)
      .send({ status })
      .then((res: Response): Response => res);
  }

  function get(token: string, path: string): Promise<Response> {
    return request(ctx.app)
      .get(path)
      .set("Authorization", token)
      .then((res: Response): Response => res);
  }

  function remove(token: string, path: string): Promise<Response> {
    return request(ctx.app)
      .delete(path)
      .set("Authorization", token)
      .then((res: Response): Response => res);
  }

  function ids(res: Response): string[] {
    return res.body.data.map((job: { id: string }): string => job.id);
  }

  /** A new job put straight into `status`, skipping the steps before it. */
  async function jobIn(status: PrintJobStatus): Promise<string> {
    const res = await hire(client);
    assert.equal(res.status, 201);
    const job = ctx.printJobsRepository.jobs.find(
      (candidate: PrintJob): boolean => candidate.id === res.body.id,
    );
    assert.ok(job);
    job.status = status;
    if (status === "printing") job.printer.available = false;
    return job.id;
  }

  async function isAvailable(): Promise<boolean> {
    const res = await request(ctx.app).get(`/printers/${printerId}`);
    return res.body.available;
  }

  beforeEach(async (): Promise<void> => {
    ctx = buildTestApp();
    owner = await register("owner", OWNER_PHONE);
    client = await register("client", CLIENT_PHONE);
    stranger = await register("stranger", "85933333333");
    const res = await request(ctx.app)
      .post("/printers")
      .set("Authorization", owner)
      .send(printerInput);
    printerId = res.body.id;
  });

  it("goes from request to done, keeping the printer busy while printing", async (): Promise<void> => {
    const created = await hire(client);
    assert.equal(created.status, 201);
    assert.equal(created.body.status, "pending");
    assert.deepEqual(created.body.printer, {
      id: printerId,
      name: "Oficina",
      model: "Prusa MK4",
    });
    assert.equal(created.body.owner.username, "owner");
    assert.equal(created.body.client.username, "client");
    assert.equal(created.body.ownerPhone, null);
    const { id } = created.body;

    const accepted = await setStatus(owner, id, "accepted");
    assert.equal(accepted.status, 200);
    assert.equal(await isAvailable(), true);

    const printing = await setStatus(owner, id, "printing");
    assert.equal(printing.status, 200);
    assert.equal(printing.body.doneAt, null);
    assert.equal(await isAvailable(), false);
    assert.equal((await hire(stranger)).status, 409);

    const done = await setStatus(owner, id, "done");
    assert.equal(done.status, 200);
    assert.ok(Date.parse(done.body.doneAt) >= Date.parse(done.body.createdAt));
    assert.equal(await isAvailable(), true);
  });

  it("validates the request and refuses the owner's own printer", async (): Promise<void> => {
    const anonymous = await request(ctx.app)
      .post(`/printers/${printerId}/jobs`)
      .send({ description: "x" });
    assert.equal(anonymous.status, 401);
    const blank = await request(ctx.app)
      .post(`/printers/${printerId}/jobs`)
      .set("Authorization", client)
      .send({ description: "   " });
    assert.equal(blank.status, 400);
    assert.equal((await hire(owner)).status, 403);
    assert.equal((await hire(client, randomUUID())).status, 404);
  });

  it("allows exactly the planned status changes, by the right person", async (): Promise<void> => {
    const statuses: PrintJobStatus[] = [
      "pending",
      "accepted",
      "printing",
      "done",
      "rejected",
      "canceled_by_owner",
      "canceled_by_client",
    ];
    const allowed = new Set([
      "owner: pending > accepted",
      "owner: pending > rejected",
      "owner: accepted > printing",
      "owner: accepted > canceled_by_owner",
      "client: accepted > canceled_by_client",
      "owner: printing > done",
      "owner: printing > canceled_by_owner",
    ]);
    const people = { owner, client, stranger };

    for (const from of statuses) {
      for (const to of statuses.slice(1)) {
        for (const [name, token] of Object.entries(people)) {
          const id = await jobIn(from);
          const change = `${name}: ${from} > ${to}`;
          const { status } = await setStatus(token, id, to);
          if (allowed.has(change)) assert.equal(status, 200, change);
          else if (name === "stranger") assert.equal(status, 403, change);
          else assert.ok(status === 403 || status === 409, change);

          // Start the next case with a free printer and no jobs.
          ctx.printJobsRepository.jobs.length = 0;
          const printer = ctx.printersRepository.printers[0];
          assert.ok(printer);
          printer.available = true;
        }
      }
    }
    const id = await jobIn("accepted");
    assert.equal((await setStatus(owner, id, "pending")).status, 400);
  });

  it("lets only the owner cancel while printing, which frees the printer", async (): Promise<void> => {
    const id = await jobIn("printing");
    assert.equal(
      (await setStatus(client, id, "canceled_by_client")).status,
      403,
    );
    assert.equal(await isAvailable(), false);

    assert.equal((await setStatus(owner, id, "canceled_by_owner")).status, 200);
    assert.equal(await isAvailable(), true);
  });

  it("shares both phones only once the job is accepted", async (): Promise<void> => {
    const expected: [PrintJobStatus, boolean][] = [
      ["pending", false],
      ["accepted", true],
      ["done", true],
      ["rejected", false],
      ["canceled_by_owner", false],
      ["canceled_by_client", false],
      // Last: the printer takes no new jobs while printing.
      ["printing", true],
    ];
    for (const [status, shared] of expected) {
      const id = await jobIn(status);
      for (const res of [
        await get(client, "/me/jobs"),
        await get(owner, "/me/received-jobs"),
      ]) {
        const job = res.body.data.find(
          (candidate: { id: string }): boolean => candidate.id === id,
        );
        assert.equal(job.ownerPhone, shared ? OWNER_PHONE : null, status);
        assert.equal(job.clientPhone, shared ? CLIENT_PHONE : null, status);
        // Phones must not leak through the nested users either.
        assert.equal(job.owner.phone, undefined);
        assert.equal(job.client.phone, undefined);
      }
    }
  });

  it("prints one job at a time per printer", async (): Promise<void> => {
    const first = await jobIn("accepted");
    const second = await jobIn("accepted");
    assert.equal((await setStatus(owner, first, "printing")).status, 200);
    assert.equal((await setStatus(owner, second, "printing")).status, 409);
    await setStatus(owner, first, "done");
    assert.equal((await setStatus(owner, second, "printing")).status, 200);
  });

  it("lists jobs to their client, newest first", async (): Promise<void> => {
    const first = await jobIn("pending");
    const second = await jobIn("pending");

    const res = await get(client, "/me/jobs");
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 2);
    assert.deepEqual(ids(res), [second, first]);
    assert.equal((await get(owner, "/me/jobs")).body.total, 0);
    assert.equal((await request(ctx.app).get("/me/jobs")).status, 401);
  });

  it("lists the jobs of all the owner's printers, by printer and latest update", async (): Promise<void> => {
    const path = "/me/received-jobs";
    const other = await request(ctx.app)
      .post("/printers")
      .set("Authorization", owner)
      .send({ ...printerInput, name: "ender" });
    const old = (await hire(client)).body.id;
    const recent = (await hire(stranger)).body.id;
    const ender = (await hire(client, other.body.id)).body.id;
    const base = Date.now() - 60_000;
    [old, recent, ender].forEach((id: string, index: number): void => {
      const job = ctx.printJobsRepository.jobs.find(
        (candidate: PrintJob): boolean => candidate.id === id,
      );
      assert.ok(job);
      job.createdAt = new Date(base + index);
      job.updatedAt = new Date(base + index);
    });

    const list = async (query: string = ""): Promise<string[]> =>
      ids(await get(owner, path + query));
    assert.deepEqual(await list(), [ender, recent, old]);

    // A status change is an update: the job moves up within its printer.
    const accepted = await setStatus(owner, old, "accepted");
    assert.ok(
      Date.parse(accepted.body.updatedAt) > Date.parse(accepted.body.createdAt),
    );
    assert.deepEqual(await list(), [ender, old, recent]);
    assert.deepEqual(await list("?page=2&pageSize=2"), [recent]);

    assert.deepEqual(await list("?sortBy=printer&order=desc"), [
      old,
      recent,
      ender,
    ]);
    assert.deepEqual(await list("?sortBy=client"), [old, ender, recent]);
    assert.deepEqual(await list("?sortBy=status"), [ender, recent, old]);
    assert.deepEqual(await list("?sortBy=createdAt"), [old, recent, ender]);
    assert.deepEqual(await list("?sortBy=updatedAt"), [recent, ender, old]);

    assert.equal((await get(owner, `${path}?sortBy=phone`)).status, 400);
    assert.equal((await get(client, path)).body.total, 0);
    assert.equal((await request(ctx.app).get(path)).status, 401);
  });

  it("lets only the client delete a job, and only while pending", async (): Promise<void> => {
    const pending = await jobIn("pending");
    assert.equal((await remove(owner, `/jobs/${pending}`)).status, 403);
    assert.equal((await remove(client, `/jobs/${pending}`)).status, 204);
    assert.equal((await remove(client, `/jobs/${pending}`)).status, 404);

    const accepted = await jobIn("accepted");
    assert.equal((await remove(client, `/jobs/${accepted}`)).status, 409);
  });

  it("can't make a printer available while it is printing", async (): Promise<void> => {
    const id = await jobIn("printing");
    const update = (available: boolean): Promise<number> =>
      request(ctx.app)
        .put(`/printers/${printerId}`)
        .set("Authorization", owner)
        .send({ ...printerInput, available })
        .then((res: Response): number => res.status);

    assert.equal(await update(true), 409);
    assert.equal(await update(false), 200);
    await setStatus(owner, id, "done");
    assert.equal(await update(true), 200);
  });

  it("deletes a printer only without open jobs, and its old jobs stay listed", async (): Promise<void> => {
    const id = await jobIn("pending");
    const path = `/printers/${printerId}`;
    assert.equal((await remove(owner, path)).status, 409);
    await setStatus(owner, id, "accepted");
    assert.equal((await remove(owner, path)).status, 409);
    await setStatus(owner, id, "printing");
    assert.equal((await remove(owner, path)).status, 409);
    await setStatus(owner, id, "done");
    assert.equal((await remove(owner, path)).status, 204);

    const { body } = await get(client, "/me/jobs");
    assert.equal(body.data[0].printer.name, "Oficina");
  });
});
