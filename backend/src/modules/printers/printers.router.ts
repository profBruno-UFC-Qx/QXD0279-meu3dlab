import { Router, type RequestHandler } from "express";
import type { PrintersController } from "./printers.controller.ts";

export function createPrintersRouter(
  controller: PrintersController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.get("/printers", controller.list);
  router.get("/printers/:id", controller.getById);
  router.get("/me/printers", authenticate, controller.listMine);
  router.post("/printers", authenticate, controller.create);
  router.put("/printers/:id", authenticate, controller.update);
  router.delete("/printers/:id", authenticate, controller.remove);

  return router;
}
