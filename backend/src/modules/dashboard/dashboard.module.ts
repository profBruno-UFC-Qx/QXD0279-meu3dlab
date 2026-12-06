import type { RequestHandler, Router } from "express";
import type { UsersService } from "../users/users.service.ts";
import { DashboardController } from "./dashboard.controller.ts";
import { createDashboardRouter } from "./dashboard.router.ts";
import { DashboardService } from "./dashboard.service.ts";

export type DashboardModule = {
  service: DashboardService;
  router: Router;
};

export function createDashboardModule(deps: {
  usersService: UsersService;
  authenticate: RequestHandler;
}): DashboardModule {
  const service = new DashboardService(deps.usersService);
  const controller = new DashboardController(service);
  return {
    service,
    router: createDashboardRouter(controller, deps.authenticate),
  };
}
