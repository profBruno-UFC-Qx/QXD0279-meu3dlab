import type { RequestHandler, Router } from "express";
import type { PrintJobsRepository } from "../print-jobs/print-jobs.repository.ts";
import { PrintersController } from "./printers.controller.ts";
import type { PrintersRepository } from "./printers.repository.ts";
import { createPrintersRouter } from "./printers.router.ts";
import { PrintersService } from "./printers.service.ts";

export type PrintersModule = {
  service: PrintersService;
  router: Router;
};

export function createPrintersModule(deps: {
  printersRepository: PrintersRepository;
  printJobsRepository: PrintJobsRepository;
  authenticate: RequestHandler;
}): PrintersModule {
  const service = new PrintersService(
    deps.printersRepository,
    deps.printJobsRepository,
  );
  const controller = new PrintersController(service);
  return {
    service,
    router: createPrintersRouter(controller, deps.authenticate),
  };
}
