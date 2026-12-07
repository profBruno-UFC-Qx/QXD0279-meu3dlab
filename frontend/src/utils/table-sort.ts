import type { QTableProps } from "quasar";
import type { LocationQuery, LocationQueryRaw } from "vue-router";
import type { ListQuery } from "@/types";

export type TablePagination = NonNullable<QTableProps["pagination"]>;
export type TableRequest = Parameters<NonNullable<QTableProps["onRequest"]>>[0];

/** Reads `?page=&sortBy=&order=` from the URL, ignoring unknown columns. */
export function parseListQuery<F extends string>(
  query: LocationQuery,
  fields: readonly F[],
): ListQuery<F> {
  const page = Number(query.page);
  const sortBy = fields.find((field) => field === query.sortBy);
  return {
    page: Number.isInteger(page) && page > 1 ? page : 1,
    sortBy,
    order: sortBy && query.order === "desc" ? "desc" : "asc",
  };
}

/**
 * Pagination for a `q-table` sorted on the server. `rowsNumber` puts the table in
 * server mode: a header click emits `request` (asc → desc → none) instead of
 * sorting the rows locally. Paging is done by a separate `q-pagination`.
 *
 * Bind it with `v-model:pagination` and keep it in a ref that you update: with a
 * plain `:pagination`, q-table copies the value once at mount and ignores later
 * changes, so it loses track of the current sort (clicks repeat, no arrow).
 */
export function toTablePagination(
  query: ListQuery<string>,
  total: number,
): TablePagination {
  return {
    sortBy: query.sortBy ?? null,
    descending: query.order === "desc",
    page: 1,
    rowsPerPage: 0,
    rowsNumber: total,
  };
}

/** URL query for the sort chosen in a `q-table` `request` event; sorting returns to page 1. */
export function sortToRouteQuery({
  pagination,
}: TableRequest): LocationQueryRaw {
  const sortBy = pagination.sortBy || undefined;
  return {
    sortBy,
    order: sortBy && pagination.descending ? "desc" : undefined,
    page: undefined,
  };
}
