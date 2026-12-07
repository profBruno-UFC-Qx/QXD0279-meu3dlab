import type { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { BEARER_AUTH, errorResponse } from "../../shared/docs/registry.ts";
import { DashboardResponseDto } from "./dashboard.dto.ts";

export function registerDashboardDocs(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: "get",
    path: "/admin/dashboard",
    tags: ["Dashboard"],
    summary: "Get the app's overall numbers (admin)",
    security: [{ [BEARER_AUTH]: [] }],
    responses: {
      200: {
        description: "Overall numbers",
        content: { "application/json": { schema: DashboardResponseDto } },
      },
      401: errorResponse("Not authenticated"),
      403: errorResponse("Not an admin"),
    },
  });
}
