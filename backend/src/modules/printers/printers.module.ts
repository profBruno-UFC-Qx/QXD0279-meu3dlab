import type { RequestHandler, Router } from "express";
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
  authenticate: RequestHandler;
}): PrintersModule {
  const service = new PrintersService(deps.printersRepository);
  const controller = new PrintersController(service);
  return {
    service,
    router: createPrintersRouter(controller, deps.authenticate),
  };
}
