import type { NextFunction, Request, RequestHandler, Response } from "express";
import { UnauthorizedError } from "../errors/index.ts";
import type { JwtService } from "../utils/jwt.ts";

/** Reads the `Authorization: Bearer <token>` header and sets `req.user`. */
export function createAuthenticate(jwtService: JwtService): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const [scheme, token] = (req.headers.authorization ?? "").split(" ");

    if (scheme !== "Bearer" || !token) {
      throw new UnauthorizedError();
    }

    req.user = jwtService.verify(token);
    next();
  };
}
