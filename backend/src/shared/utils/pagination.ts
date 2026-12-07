import type { PageRequest, Paginated } from "../types/paginated.ts";

export function toSkipTake(page: PageRequest): { skip: number; take: number } {
  return { skip: (page.page - 1) * page.pageSize, take: page.pageSize };
}

export function toPaginated<T>(
  data: T[],
  total: number,
  page: PageRequest,
): Paginated<T> {
  return { data, total, page: page.page, pageSize: page.pageSize };
}
