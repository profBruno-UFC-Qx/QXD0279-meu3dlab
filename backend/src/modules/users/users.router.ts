import { Router, type RequestHandler } from "express";
import { ROLE } from "../../shared/constants/roles.ts";
import { authorize } from "../../shared/middlewares/authorize.ts";
import type { UsersController } from "./users.controller.ts";

export function createUsersRouter(
  controller: UsersController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use("/users", authenticate, authorize(ROLE.ADMIN));
  router.get("/users", controller.list);
  router.get("/users/:id", controller.getById);
  router.get("/users/:id/printers", controller.listPrinters);

  return router;
}
