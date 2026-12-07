import type { RequestHandler, Router } from "express";
import type { PrintersService } from "../printers/printers.service.ts";
import { PrintJobsController } from "./print-jobs.controller.ts";
import type { PrintJobsRepository } from "./print-jobs.repository.ts";
import { createPrintJobsRouter } from "./print-jobs.router.ts";
import { PrintJobsService } from "./print-jobs.service.ts";

export type PrintJobsModule = {
  service: PrintJobsService;
  router: Router;
};

export function createPrintJobsModule(deps: {
  printJobsRepository: PrintJobsRepository;
  printersService: PrintersService;
  authenticate: RequestHandler;
}): PrintJobsModule {
  const service = new PrintJobsService(
    deps.printJobsRepository,
    deps.printersService,
  );
  const controller = new PrintJobsController(service);
  return {
    service,
    router: createPrintJobsRouter(controller, deps.authenticate),
  };
}
