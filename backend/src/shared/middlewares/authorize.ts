import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { Role } from "../constants/roles.ts";
import { ForbiddenError } from "../errors/index.ts";
import { getAuthUser } from "../utils/request.ts";

/** Must run after `authenticate`. Allows only the given roles. */
export function authorize(...roles: Role[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!roles.includes(getAuthUser(req).role)) {
      throw new ForbiddenError();
    }
    next();
  };
}
