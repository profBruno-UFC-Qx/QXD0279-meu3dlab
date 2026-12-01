import cors from "cors";
import express, { type Express, type Request, type Response } from "express";
import { pinoHttp } from "pino-http";
import swaggerUi from "swagger-ui-express";
import type { Container } from "./container.ts";
import { HTTP_STATUS } from "./shared/constants/http-status.ts";
import { buildOpenApiDocument } from "./shared/docs/openapi.ts";
import { NotFoundError } from "./shared/errors/index.ts";
import { requestLogLevel } from "./shared/logger/logger.ts";
import { errorHandler } from "./shared/middlewares/error-handler.ts";

/** Builds the Express app. Never calls `listen`, so tests can use it with supertest. */
export function createApp(container: Container): Express {
  const { env, logger, routers } = container;
  const app = express();

  // First, so it times the whole request.
  app.use(pinoHttp({ logger, customLogLevel: requestLogLevel }));
  app.use(cors({ origin: env.FRONTEND_ORIGIN }));
  app.use(express.json());

  app.get("/health", (_req: Request, res: Response): void => {
    res.status(HTTP_STATUS.OK).json({ status: "ok" });
  });

  for (const router of routers) {
    app.use(router);
  }

  if (env.NODE_ENV !== "production") {
    const document = buildOpenApiDocument();
    app.get("/docs/openapi.json", (_req: Request, res: Response): void => {
      res.json(document);
    });
    app.use("/docs", swaggerUi.serve, swaggerUi.setup(document));
  }

  app.use((_req: Request, _res: Response): void => {
    throw new NotFoundError("Route not found");
  });
  app.use(errorHandler);

  return app;
}
