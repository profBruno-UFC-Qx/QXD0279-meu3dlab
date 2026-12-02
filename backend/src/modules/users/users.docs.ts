import type { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { BEARER_AUTH, errorResponse } from "../../shared/docs/registry.ts";
import { PageQueryDto } from "../../shared/dto/page-query.dto.ts";
import { PaginatedPrintersResponseDto } from "../printers/printers.dto.ts";
import {
  PaginatedUsersResponseDto,
  UserListQueryDto,
  UserParamsDto,
  UserResponseDto,
} from "./users.dto.ts";

export function registerUsersDocs(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: "get",
    path: "/users",
    tags: ["Users"],
    summary: "List users with their printer count (admin)",
    security: [{ [BEARER_AUTH]: [] }],
    request: { query: UserListQueryDto },
    responses: {
      200: {
        description: "Paginated users",
        content: { "application/json": { schema: PaginatedUsersResponseDto } },
      },
      401: errorResponse("Not authenticated"),
      403: errorResponse("Not an admin"),
    },
  });

  registry.registerPath({
    method: "get",
    path: "/users/{id}",
    tags: ["Users"],
    summary: "Get a user by id (admin)",
    security: [{ [BEARER_AUTH]: [] }],
    request: { params: UserParamsDto },
    responses: {
      200: {
        description: "The user",
        content: { "application/json": { schema: UserResponseDto } },
      },
      401: errorResponse("Not authenticated"),
      403: errorResponse("Not an admin"),
      404: errorResponse("User not found"),
    },
  });

  registry.registerPath({
    method: "get",
    path: "/users/{id}/printers",
    tags: ["Users"],
    summary: "List a user's printers, newest first (admin)",
    security: [{ [BEARER_AUTH]: [] }],
    request: { params: UserParamsDto, query: PageQueryDto },
    responses: {
      200: {
        description: "Paginated printers of the user",
        content: {
          "application/json": { schema: PaginatedPrintersResponseDto },
        },
      },
      401: errorResponse("Not authenticated"),
      403: errorResponse("Not an admin"),
      404: errorResponse("User not found"),
    },
  });
}
