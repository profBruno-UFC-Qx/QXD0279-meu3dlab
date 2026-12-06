import { DataSource } from "typeorm";
import { LoginSchema } from "../modules/logins/logins.model.ts";
import { PrintJobSchema } from "../modules/print-jobs/print-jobs.model.ts";
import { PrinterSchema } from "../modules/printers/printers.model.ts";
import { UserSchema } from "../modules/users/users.model.ts";
import type { Env } from "../shared/config/env.ts";
import { CreateUsers1764633600000 } from "./migrations/1764633600000-CreateUsers.ts";
import { CreatePrinters1764633600001 } from "./migrations/1764633600001-CreatePrinters.ts";
import { AddPrintersDeletedAt1764806400000 } from "./migrations/1764806400000-AddPrintersDeletedAt.ts";
import { MakePrintersDescriptionNullable1764979200000 } from "./migrations/1764979200000-MakePrintersDescriptionNullable.ts";
import { CreateLogins1765065600000 } from "./migrations/1765065600000-CreateLogins.ts";
import { AddUsersPhone1765152000000 } from "./migrations/1765152000000-AddUsersPhone.ts";
import { CreatePrintJobs1765152000001 } from "./migrations/1765152000001-CreatePrintJobs.ts";
import { AddPrintJobsUpdatedAt1765238400000 } from "./migrations/1765238400000-AddPrintJobsUpdatedAt.ts";

export function createDataSource(env: Env): DataSource {
  return new DataSource({
    type: "postgres",
    url: env.DATABASE_URL,
    // Supabase requires TLS.
    ssl: env.DATABASE_URL.includes("localhost")
      ? false
      : { rejectUnauthorized: false },
    entities: [UserSchema, PrinterSchema, LoginSchema, PrintJobSchema],
    migrations: [
      CreateUsers1764633600000,
      CreatePrinters1764633600001,
      AddPrintersDeletedAt1764806400000,
      MakePrintersDescriptionNullable1764979200000,
      CreateLogins1765065600000,
      AddUsersPhone1765152000000,
      CreatePrintJobs1765152000001,
      AddPrintJobsUpdatedAt1765238400000,
    ],
    synchronize: false,
    logging:
      env.NODE_ENV === "development" ? ["error", "migration"] : ["error"],
  });
}
