import type { ListQuery } from "@/types";

/** `?page=&sortBy=&order=`, leaving out defaults. */
export function toListSearch<F extends string>(query: ListQuery<F>): string {
  const params = new URLSearchParams();
  if (query.page && query.page > 1) params.set("page", String(query.page));
  if (query.sortBy) {
    params.set("sortBy", query.sortBy);
    params.set("order", query.order ?? "asc");
  }
  const search = params.toString();
  return search ? `?${search}` : "";
}
