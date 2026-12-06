import { request } from ".";
import type { DashboardStats } from "@/types";

/** Admin-only route. */
export const DashboardService = {
  getStats: () => request<DashboardStats>("/admin/dashboard", { auth: true }),
};
