import { request } from ".";
import { toListSearch } from "./list-query";
import type {
  ListQuery,
  Paginated,
  Printer,
  UserListItem,
  UserSortField,
} from "@/types";

/** Admin-only routes. */
export const UserService = {
  findAll: (query: ListQuery<UserSortField> = {}) =>
    request<Paginated<UserListItem>>(`/users${toListSearch(query)}`, {
      auth: true,
    }),

  /** Printers of one user, newest first. */
  findPrinters: (id: string, page = 1) =>
    request<Paginated<Printer>>(
      `/users/${id}/printers${toListSearch({ page })}`,
      {
        auth: true,
      },
    ),
};
