import type { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { BEARER_AUTH, errorResponse } from "../../shared/docs/registry.ts";
import { UserResponseDto } from "../users/users.dto.ts";
import { AuthResponseDto, LoginDto, RegisterDto } from "./auth.dto.ts";

export function registerAuthDocs(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: "post",
    path: "/auth/register",
    tags: ["Auth"],
    summary: "Create an account and get a token",
    request: {
      body: { content: { "application/json": { schema: RegisterDto } } },
    },
    responses: {
      201: {
        description: "Account created",
        content: { "application/json": { schema: AuthResponseDto } },
      },
      400: errorResponse("Invalid body"),
      409: errorResponse("Email or username already in use"),
    },
  });

  registry.registerPath({
    method: "post",
    path: "/auth/login",
    tags: ["Auth"],
    summary: "Log in with email and password",
    request: {
      body: { content: { "application/json": { schema: LoginDto } } },
    },
    responses: {
      200: {
        description: "Logged in",
        content: { "application/json": { schema: AuthResponseDto } },
      },
      400: errorResponse("Invalid body"),
      401: errorResponse("Invalid email or password"),
    },
  });

  registry.registerPath({
    method: "get",
    path: "/auth/me",
    tags: ["Auth"],
    summary: "Current user",
    security: [{ [BEARER_AUTH]: [] }],
    responses: {
      200: {
        description: "The logged-in user",
        content: { "application/json": { schema: UserResponseDto } },
      },
      401: errorResponse("Not authenticated"),
    },
  });
}
