import { request } from ".";
import type { Paginated, Printer, UserListItem } from "@/types";

function pageParam(page: number): string {
  return page > 1 ? `?page=${page}` : "";
}

/** Admin-only routes. */
export const UserService = {
  findAll: (page = 1) =>
    request<Paginated<UserListItem>>(`/users${pageParam(page)}`, {
      auth: true,
    }),

  /** Printers of one user, newest first. */
  findPrinters: (id: string, page = 1) =>
    request<Paginated<Printer>>(`/users/${id}/printers${pageParam(page)}`, {
      auth: true,
    }),
};
