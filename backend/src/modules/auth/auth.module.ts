import type { RequestHandler, Router } from "express";
import type { JwtService } from "../../shared/utils/jwt.ts";
import type { PasswordHasher } from "../../shared/utils/password.ts";
import type { LoginsRepository } from "../logins/logins.repository.ts";
import type { UsersRepository } from "../users/users.repository.ts";
import { AuthController } from "./auth.controller.ts";
import { createAuthRouter } from "./auth.router.ts";
import { AuthService } from "./auth.service.ts";

export type AuthModule = {
  service: AuthService;
  router: Router;
};

export function createAuthModule(deps: {
  usersRepository: UsersRepository;
  loginsRepository: LoginsRepository;
  passwordHasher: PasswordHasher;
  jwtService: JwtService;
  authenticate: RequestHandler;
  blockedLoginEmails: readonly string[];
}): AuthModule {
  const service = new AuthService(
    deps.usersRepository,
    deps.loginsRepository,
    deps.passwordHasher,
    deps.jwtService,
    deps.blockedLoginEmails,
  );
  const controller = new AuthController(service);
  return { service, router: createAuthRouter(controller, deps.authenticate) };
}
