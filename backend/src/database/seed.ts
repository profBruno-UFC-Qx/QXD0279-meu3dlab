// Seeds development data (`npm run seed`): dev users, then their sample printers. Refuses to run in production.
import "dotenv/config";
import { PrinterSchema } from "../modules/printers/printers.model.ts";
import { PrintersRepository } from "../modules/printers/printers.repository.ts";
import { UserSchema } from "../modules/users/users.model.ts";
import { UsersRepository } from "../modules/users/users.repository.ts";
import { parseEnv } from "../shared/config/env.ts";
import { PasswordHasher } from "../shared/utils/password.ts";
import { createDataSource } from "./data-source.ts";
import { DEV_PRINTERS, seedDevPrinters } from "./seeds/dev-printers.ts";
import { DEV_USERS, seedDevUsers } from "./seeds/dev-users.ts";

async function main(): Promise<void> {
  const env = parseEnv(process.env);

  if (env.NODE_ENV === "production") {
    console.error(
      "Refusing to seed: dev users must never exist in production (NODE_ENV=production).",
    );
    process.exit(1);
  }

  const dataSource = await createDataSource(env).initialize();
  try {
    const usersRepository = new UsersRepository(
      dataSource.getRepository(UserSchema),
    );
    const created = await seedDevUsers(usersRepository, new PasswordHasher());
    console.log(
      `Dev users: created ${created}, already existed ${DEV_USERS.length - created}.`,
    );

    const printersRepository = new PrintersRepository(
      dataSource.getRepository(PrinterSchema),
    );
    const createdPrinters = await seedDevPrinters(
      usersRepository,
      printersRepository,
    );
    console.log(
      `Dev printers: created ${createdPrinters}, already existed ${DEV_PRINTERS.length - createdPrinters}.`,
    );
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown): void => {
  console.error(error);
  process.exit(1);
});
