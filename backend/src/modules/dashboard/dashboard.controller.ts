import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/http-status.ts";
import type { DashboardService } from "./dashboard.service.ts";

export class DashboardController {
  private readonly dashboardService: DashboardService;

  constructor(dashboardService: DashboardService) {
    this.dashboardService = dashboardService;
  }

  getStats = async (_req: Request, res: Response): Promise<void> => {
    res.status(HTTP_STATUS.OK).json(await this.dashboardService.getStats());
  };
}
