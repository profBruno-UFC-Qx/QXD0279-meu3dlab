import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import request from "supertest";
import { buildTestApp, type TestApp } from "../../test/build-test-app.ts";
import type { User } from "../users/users.model.ts";

const DAY_MS = 24 * 60 * 60 * 1000;

describe("admin dashboard", (): void => {
  let ctx: TestApp;
  let admin: string;
  let carla: string;

  async function register(username: string): Promise<string> {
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

  function findUser(username: string): User {
    const user = ctx.usersRepository.users.find(
      (candidate: User): boolean => candidate.username === username,
    );
    assert.ok(user);
    return user;
  }

  /** Moves every login of the user to `days` days ago. */
  function ageLogins(username: string, days: number): void {
    const { id } = findUser(username);
    for (const login of ctx.loginsRepository.logins) {
      if (login.userId === id) {
        login.createdAt = new Date(Date.now() - days * DAY_MS);
      }
    }
  }

  async function createPrinter(
    token: string,
    available: boolean,
  ): Promise<string> {
    const res = await request(ctx.app)
      .post("/printers")
      .set("Authorization", token)
      .send({ name: "Oficina", model: "Prusa MK4", price: 15, available });
    assert.equal(res.status, 201);
    return res.body.id;
  }

  async function hire(token: string, printerId: string): Promise<string> {
    const res = await request(ctx.app)
      .post(`/printers/${printerId}/jobs`)
      .set("Authorization", token)
      .send({ description: "Phone stand" });
    assert.equal(res.status, 201);
    return res.body.id;
  }

  async function setStatus(
    token: string,
    jobId: string,
    status: string,
  ): Promise<void> {
    const res = await request(ctx.app)
      .patch(`/jobs/${jobId}/status`)
      .set("Authorization", token)
      .send({ status });
    assert.equal(res.status, 200);
  }

  async function activeUsers(): Promise<number> {
    const res = await request(ctx.app)
      .get("/admin/dashboard")
      .set("Authorization", admin);
    assert.equal(res.status, 200);
    return res.body.activeUsers;
  }

  // The admin's login is recent, so they are always one of the active users.
  beforeEach(async (): Promise<void> => {
    ctx = buildTestApp();
    await register("admin");
    findUser("admin").role = "admin";
    const res = await request(ctx.app)
      .post("/auth/login")
      .send({ email: "admin@example.com", password: "secret123" });
    admin = `Bearer ${res.body.token}`;
    carla = await register("carla");
  });

  it("allows only admins", async (): Promise<void> => {
    const anonymous = await request(ctx.app).get("/admin/dashboard");
    assert.equal(anonymous.status, 401);
    const asUser = await request(ctx.app)
      .get("/admin/dashboard")
      .set("Authorization", carla);
    assert.equal(asUser.status, 403);
  });

  it("counts every user, active or not", async (): Promise<void> => {
    ageLogins("carla", 30);
    const res = await request(ctx.app)
      .get("/admin/dashboard")
      .set("Authorization", admin);
    assert.equal(res.body.totalUsers, 2);
    assert.equal(res.body.activeUsers, 1);
  });

  it("counts a login from the last 7 days as active", async (): Promise<void> => {
    ageLogins("carla", 6);
    assert.equal(await activeUsers(), 2);
    ageLogins("carla", 8);
    assert.equal(await activeUsers(), 1);
  });

  it("counts the owner of an available printer as active", async (): Promise<void> => {
    ageLogins("carla", 30);
    const id = await createPrinter(carla, true);
    assert.equal(await activeUsers(), 2);

    await request(ctx.app)
      .delete(`/printers/${id}`)
      .set("Authorization", carla);
    assert.equal(await activeUsers(), 1);
  });

  it("ignores unavailable printers", async (): Promise<void> => {
    ageLogins("carla", 30);
    await createPrinter(carla, false);
    assert.equal(await activeUsers(), 1);
  });

  it("counts the owner and the client of a print being done as active", async (): Promise<void> => {
    const bruno = await register("bruno");
    const job = await hire(bruno, await createPrinter(carla, true));
    ageLogins("carla", 30);
    ageLogins("bruno", 30);
    await setStatus(carla, job, "accepted");
    // Only the admin and carla, who has an available printer.
    assert.equal(await activeUsers(), 2);

    await setStatus(carla, job, "printing");
    assert.equal(await activeUsers(), 3);

    // The printer is available again, so only bruno stops being active.
    await setStatus(carla, job, "done");
    assert.equal(await activeUsers(), 2);
  });

  it("counts print jobs in total and by status, zeros included", async (): Promise<void> => {
    const stats = async (): Promise<object> => {
      const { body } = await request(ctx.app)
        .get("/admin/dashboard")
        .set("Authorization", admin);
      return {
        total: body.totalPrintJobs,
        byStatus: body.printJobsByStatus,
      };
    };
    const none = {
      pending: 0,
      accepted: 0,
      printing: 0,
      done: 0,
      rejected: 0,
      canceled_by_owner: 0,
      canceled_by_client: 0,
    };
    assert.deepEqual(await stats(), { total: 0, byStatus: none });

    const printer = await createPrinter(carla, true);
    await hire(admin, printer);
    await hire(admin, printer);
    await setStatus(carla, await hire(admin, printer), "rejected");
    assert.deepEqual(await stats(), {
      total: 3,
      byStatus: { ...none, pending: 2, rejected: 1 },
    });
  });

  it("counts a user once when both rules match", async (): Promise<void> => {
    await createPrinter(carla, true);
    assert.equal(await activeUsers(), 2);
  });
});
