import type { AuthUser } from "./auth-user.ts";

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthUser;
  }
}
