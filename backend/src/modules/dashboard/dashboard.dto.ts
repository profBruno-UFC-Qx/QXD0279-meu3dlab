import { z } from "../../shared/docs/zod.ts";

export const DashboardResponseDto = z
  .object({
    totalUsers: z.int().min(0),
    activeUsers: z.int().min(0).openapi({
      description:
        "Users with an available printer, a print being done (as owner or client) or a login in the last 7 days",
    }),
  })
  .openapi("Dashboard");

export type DashboardResponse = z.infer<typeof DashboardResponseDto>;
