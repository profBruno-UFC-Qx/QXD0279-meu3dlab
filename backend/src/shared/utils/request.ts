import type { Request } from "express";
import { UnauthorizedError } from "../errors/index.ts";
import type { AuthUser } from "../types/auth-user.ts";

/** Returns `req.user` set by `authenticate`. Throws when the route wasn't authenticated. */
export function getAuthUser(req: Request): AuthUser {
  if (!req.user) {
    throw new UnauthorizedError();
  }
  return req.user;
}
