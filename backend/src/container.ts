import type { RequestHandler, Router } from "express";
import type { Logger } from "pino";
import type { DataSource } from "typeorm";
import { DEV_USER_EMAILS } from "./database/seeds/dev-users.ts";
import { createAuthModule } from "./modules/auth/auth.module.ts";
import { createDashboardModule } from "./modules/dashboard/dashboard.module.ts";
import { LoginSchema } from "./modules/logins/logins.model.ts";
import { LoginsRepository } from "./modules/logins/logins.repository.ts";
import { PrintJobSchema } from "./modules/print-jobs/print-jobs.model.ts";
import { createPrintJobsModule } from "./modules/print-jobs/print-jobs.module.ts";
import { PrintJobsRepository } from "./modules/print-jobs/print-jobs.repository.ts";
import { PrinterSchema } from "./modules/printers/printers.model.ts";
import { createPrintersModule } from "./modules/printers/printers.module.ts";
import { PrintersRepository } from "./modules/printers/printers.repository.ts";
import { UserSchema } from "./modules/users/users.model.ts";
import { createUsersModule } from "./modules/users/users.module.ts";
import { UsersRepository } from "./modules/users/users.repository.ts";
import type { Env } from "./shared/config/env.ts";
import { createLogger } from "./shared/logger/logger.ts";
import { createAuthenticate } from "./shared/middlewares/authenticate.ts";
import { JwtService } from "./shared/utils/jwt.ts";
import { PasswordHasher } from "./shared/utils/password.ts";

export type Repositories = {
  usersRepository: UsersRepository;
  printersRepository: PrintersRepository;
  loginsRepository: LoginsRepository;
  printJobsRepository: PrintJobsRepository;
};

export type Container = {
  env: Env;
  logger: Logger;
  routers: Router[];
};

/** Builds the TypeORM-backed repositories. Tests skip this and pass fakes to `buildContainer`. */
export function createRepositories(dataSource: DataSource): Repositories {
  return {
    usersRepository: new UsersRepository(dataSource.getRepository(UserSchema)),
    printersRepository: new PrintersRepository(
      dataSource.getRepository(PrinterSchema),
    ),
    loginsRepository: new LoginsRepository(
      dataSource.getRepository(LoginSchema),
    ),
    printJobsRepository: new PrintJobsRepository(
      dataSource.getRepository(PrintJobSchema),
    ),
  };
}

/** Composition root: the only place (with `*.module.ts`) that instantiates classes. */
export function buildContainer(
  env: Env,
  repositories: Repositories,
): Container {
  const logger = createLogger(env);
  const jwtService = new JwtService(env.JWT_SECRET, env.JWT_EXPIRES_IN);
  const passwordHasher = new PasswordHasher();
  const authenticate: RequestHandler = createAuthenticate(jwtService);

  const auth = createAuthModule({
    usersRepository: repositories.usersRepository,
    loginsRepository: repositories.loginsRepository,
    passwordHasher,
    jwtService,
    authenticate,
    // Dev users (see `npm run seed`) can never log in in production.
    blockedLoginEmails: env.NODE_ENV === "production" ? DEV_USER_EMAILS : [],
  });
  const printers = createPrintersModule({
    printersRepository: repositories.printersRepository,
    printJobsRepository: repositories.printJobsRepository,
    authenticate,
  });
  const printJobs = createPrintJobsModule({
    printJobsRepository: repositories.printJobsRepository,
    printersService: printers.service,
    authenticate,
  });
  const users = createUsersModule({
    usersRepository: repositories.usersRepository,
    printersService: printers.service,
    authenticate,
  });

  const dashboard = createDashboardModule({
    usersService: users.service,
    printJobsService: printJobs.service,
    authenticate,
  });

  return {
    env,
    logger,
    routers: [
      auth.router,
      users.router,
      printers.router,
      printJobs.router,
      dashboard.router,
    ],
  };
}
