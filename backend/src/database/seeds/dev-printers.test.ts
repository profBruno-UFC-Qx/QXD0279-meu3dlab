import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PasswordHasher } from "../../shared/utils/password.ts";
import { buildTestApp } from "../../test/build-test-app.ts";
import { DEV_PRINTERS, seedDevPrinters } from "./dev-printers.ts";
import { seedDevUsers } from "./dev-users.ts";

describe("dev printers seed", (): void => {
  it("creates every sample printer once and is idempotent", async (): Promise<void> => {
    const ctx = buildTestApp();
    const usersRepository = ctx.usersRepository.asUsersRepository();
    const printersRepository = ctx.printersRepository.asPrintersRepository();
    await seedDevUsers(usersRepository, new PasswordHasher(4));

    assert.equal(
      await seedDevPrinters(usersRepository, printersRepository),
      DEV_PRINTERS.length,
    );
    assert.equal(await seedDevPrinters(usersRepository, printersRepository), 0);
    assert.equal(ctx.printersRepository.printers.length, DEV_PRINTERS.length);
  });
});
