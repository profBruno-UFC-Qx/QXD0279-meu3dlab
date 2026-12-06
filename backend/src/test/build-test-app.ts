import type { Express } from "express";
import { createApp } from "../app.ts";
import { buildContainer } from "../container.ts";
import type { Login } from "../modules/logins/logins.model.ts";
import type { PrintJob } from "../modules/print-jobs/print-jobs.model.ts";
import type { Printer } from "../modules/printers/printers.model.ts";
import type { Env } from "../shared/config/env.ts";
import { InMemoryLoginsRepository } from "./in-memory-logins-repository.ts";
import { InMemoryPrintJobsRepository } from "./in-memory-print-jobs-repository.ts";
import { InMemoryPrintersRepository } from "./in-memory-printers-repository.ts";
import { InMemoryUsersRepository } from "./in-memory-users-repository.ts";

export const testEnv: Env = {
  NODE_ENV: "test",
  PORT: 0,
  DATABASE_URL: "postgresql://unused:unused@localhost:5432/unused",
  JWT_SECRET: "test-secret-test-secret-test-secret!",
  JWT_EXPIRES_IN: "1h",
  FRONTEND_ORIGIN: "http://localhost:5173",
  LOG_LEVEL: "silent",
};

export type TestApp = {
  app: Express;
  usersRepository: InMemoryUsersRepository;
  printersRepository: InMemoryPrintersRepository;
  loginsRepository: InMemoryLoginsRepository;
  printJobsRepository: InMemoryPrintJobsRepository;
};

/** The real app wired with in-memory repositories: no database, no `listen`. */
export function buildTestApp(envOverrides: Partial<Env> = {}): TestApp {
  const usersRepository = new InMemoryUsersRepository();
  const printersRepository = new InMemoryPrintersRepository(usersRepository);
  const loginsRepository = new InMemoryLoginsRepository();
  const printJobsRepository = new InMemoryPrintJobsRepository(
    usersRepository,
    printersRepository,
  );
  usersRepository.printersCountOf = (userId: string): number =>
    printersRepository.printers.filter(
      (printer: Printer): boolean =>
        printer.ownerId === userId && printer.deletedAt === null,
    ).length;
  usersRepository.hasAvailablePrinter = (userId: string): boolean =>
    printersRepository.printers.some(
      (printer: Printer): boolean =>
        printer.ownerId === userId &&
        printer.available &&
        printer.deletedAt === null,
    );
  usersRepository.hasPrintingJob = (userId: string): boolean =>
    printJobsRepository.jobs.some(
      (job: PrintJob): boolean =>
        job.status === "printing" &&
        (job.ownerId === userId || job.clientId === userId),
    );
  usersRepository.hasLoginSince = (userId: string, since: Date): boolean =>
    loginsRepository.logins.some(
      (login: Login): boolean =>
        login.userId === userId && login.createdAt >= since,
    );
  const container = buildContainer(
    { ...testEnv, ...envOverrides },
    {
      usersRepository: usersRepository.asUsersRepository(),
      printersRepository: printersRepository.asPrintersRepository(),
      loginsRepository: loginsRepository.asLoginsRepository(),
      printJobsRepository: printJobsRepository.asPrintJobsRepository(),
    },
  );
  return {
    app: createApp(container),
    usersRepository,
    printersRepository,
    loginsRepository,
    printJobsRepository,
  };
}
