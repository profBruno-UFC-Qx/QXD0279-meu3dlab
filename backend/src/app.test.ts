import assert from "node:assert/strict";
import { describe, it } from "node:test";
import request from "supertest";
import { buildTestApp } from "./test/build-test-app.ts";

describe("app", (): void => {
  it("answers the health check", async (): Promise<void> => {
    const res = await request(buildTestApp().app).get("/health");
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: "ok" });
  });

  it("returns a JSON 404 for unknown routes", async (): Promise<void> => {
    const res = await request(buildTestApp().app).get("/nope");
    assert.equal(res.status, 404);
    assert.equal(res.body.message, "Route not found");
  });

  it("serves the OpenAPI document outside production", async (): Promise<void> => {
    const res = await request(buildTestApp().app).get("/docs/openapi.json");
    assert.equal(res.status, 200);
    assert.ok(res.body.paths["/auth/login"]);
  });
});
