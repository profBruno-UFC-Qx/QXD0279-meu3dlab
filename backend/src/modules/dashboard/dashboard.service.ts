import type { UsersService } from "../users/users.service.ts";
import type { DashboardResponse } from "./dashboard.dto.ts";

/** Aggregates numbers from the other modules; it has no table of its own. */
export class DashboardService {
  private readonly usersService: UsersService;

  constructor(usersService: UsersService) {
    this.usersService = usersService;
  }

  async getStats(): Promise<DashboardResponse> {
    const [totalUsers, activeUsers] = await Promise.all([
      this.usersService.countAll(),
      this.usersService.countActive(),
    ]);
    return { totalUsers, activeUsers };
  }
}
