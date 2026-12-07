import { Router, type RequestHandler } from "express";
import { ROLE } from "../../shared/constants/roles.ts";
import { authorize } from "../../shared/middlewares/authorize.ts";
import type { DashboardController } from "./dashboard.controller.ts";

export function createDashboardRouter(
  controller: DashboardController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.get(
    "/admin/dashboard",
    authenticate,
    authorize(ROLE.ADMIN),
    controller.getStats,
  );

  return router;
}
