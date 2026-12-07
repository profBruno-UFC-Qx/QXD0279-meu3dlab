import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "./zod.ts";

export const BEARER_AUTH = "bearerAuth";

export const ErrorResponseDto = z
  .object({ message: z.string() })
  .openapi("ErrorResponse");

/** Creates a registry with the shared security scheme and error schema. */
export function createRegistry(): OpenAPIRegistry {
  const registry = new OpenAPIRegistry();

  registry.registerComponent("securitySchemes", BEARER_AUTH, {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
  });
  registry.register("ErrorResponse", ErrorResponseDto);

  return registry;
}

/** Standard `{ message }` error response entry for a route's `responses`. */
export function errorResponse(description: string): {
  description: string;
  content: { "application/json": { schema: typeof ErrorResponseDto } };
} {
  return {
    description,
    content: { "application/json": { schema: ErrorResponseDto } },
  };
}
