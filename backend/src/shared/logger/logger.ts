import type { IncomingMessage, ServerResponse } from "node:http";
import { pino, type LevelWithSilent, type Logger } from "pino";
import type { Env } from "../config/env.ts";
import { HTTP_STATUS } from "../constants/http-status.ts";

/** JSON logger for the whole app. `npm run dev` pipes it through pino-pretty. */
export function createLogger(env: Env): Logger {
  return pino({
    level: env.LOG_LEVEL,
    // Keep tokens out of the logs.
    redact: ["req.headers.authorization", "req.headers.cookie"],
  });
}

/** 5xx → error, 4xx → warn, everything else → info. */
export function requestLogLevel(
  _req: IncomingMessage,
  res: ServerResponse,
  err?: Error,
): LevelWithSilent {
  if (err || res.statusCode >= HTTP_STATUS.INTERNAL_SERVER_ERROR)
    return "error";
  if (res.statusCode >= HTTP_STATUS.BAD_REQUEST) return "warn";
  return "info";
}
