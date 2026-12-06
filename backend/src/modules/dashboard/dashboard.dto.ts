import { z } from "../../shared/docs/zod.ts";
import { PRINT_JOB_STATUS } from "../print-jobs/print-jobs.model.ts";

export const DashboardResponseDto = z
  .object({
    totalUsers: z.int().min(0),
    activeUsers: z.int().min(0).openapi({
      description:
        "Users with an available printer, a print being done (as owner or client) or a login in the last 7 days",
    }),
    totalPrintJobs: z.int().min(0),
    printJobsByStatus: z
      .record(z.enum(PRINT_JOB_STATUS), z.int().min(0))
      .openapi({ description: "Every status, 0 included" }),
  })
  .openapi("Dashboard");

export type DashboardResponse = z.infer<typeof DashboardResponseDto>;
