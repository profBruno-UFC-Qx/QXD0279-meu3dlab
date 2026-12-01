import { pino, type Logger } from 'pino'
import type { Env } from '../config/env.ts'

/** JSON logger for the whole app. `npm run dev` pipes it through pino-pretty. */
export function createLogger(env: Env): Logger {
  return pino({
    level: env.LOG_LEVEL,
    // Keep tokens out of the logs.
    redact: ['req.headers.authorization', 'req.headers.cookie'],
  })
}
