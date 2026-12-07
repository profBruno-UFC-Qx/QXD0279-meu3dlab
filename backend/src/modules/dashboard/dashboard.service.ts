import type { PrintJobsService } from "../print-jobs/print-jobs.service.ts";
import type { UsersService } from "../users/users.service.ts";
import type { DashboardResponse } from "./dashboard.dto.ts";

/** Aggregates numbers from the other modules; it has no table of its own. */
export class DashboardService {
  private readonly usersService: UsersService;
  private readonly printJobsService: PrintJobsService;

  constructor(usersService: UsersService, printJobsService: PrintJobsService) {
    this.usersService = usersService;
    this.printJobsService = printJobsService;
  }

  async getStats(): Promise<DashboardResponse> {
    const [totalUsers, activeUsers, printJobsByStatus] = await Promise.all([
      this.usersService.countAll(),
      this.usersService.countActive(),
      this.printJobsService.countByStatus(),
    ]);
    // Summed, not queried, so the total always matches the statuses.
    const totalPrintJobs = Object.values(printJobsByStatus).reduce(
      (sum: number, count: number): number => sum + count,
      0,
    );
    return { totalUsers, activeUsers, totalPrintJobs, printJobsByStatus };
  }
}
