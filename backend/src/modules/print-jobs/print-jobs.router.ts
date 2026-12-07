import { Router, type RequestHandler } from "express";
import type { PrintJobsController } from "./print-jobs.controller.ts";

export function createPrintJobsRouter(
  controller: PrintJobsController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.post("/printers/:id/jobs", authenticate, controller.create);
  router.get("/me/jobs", authenticate, controller.listMine);
  router.get("/me/received-jobs", authenticate, controller.listReceived);
  router.patch("/jobs/:id/status", authenticate, controller.changeStatus);
  router.delete("/jobs/:id", authenticate, controller.remove);

  return router;
}
