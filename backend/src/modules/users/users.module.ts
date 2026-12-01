import type { RequestHandler, Router } from "express";
import type { PrintersService } from "../printers/printers.service.ts";
import { UsersController } from "./users.controller.ts";
import { createUsersRouter } from "./users.router.ts";
import type { UsersRepository } from "./users.repository.ts";
import { UsersService } from "./users.service.ts";

export type UsersModule = {
  service: UsersService;
  router: Router;
};

export function createUsersModule(deps: {
  usersRepository: UsersRepository;
  printersService: PrintersService;
  authenticate: RequestHandler;
}): UsersModule {
  const service = new UsersService(deps.usersRepository, deps.printersService);
  const controller = new UsersController(service);
  return { service, router: createUsersRouter(controller, deps.authenticate) };
}
