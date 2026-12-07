import { request } from ".";
import { toListSearch } from "./list-query";
import type {
  ListQuery,
  MyPrinterSortField,
  Paginated,
  Printer,
  PrinterInput,
  PrinterQuery,
} from "@/types";

function toSearchParams(query: PrinterQuery): string {
  const params = new URLSearchParams();
  if (query.page && query.page > 1) params.set("page", String(query.page));
  if (query.q) params.set("q", query.q);
  if (query.available !== undefined)
    params.set("available", String(query.available));
  if (query.sort) params.set("sort", query.sort);
  const search = params.toString();
  return search ? `?${search}` : "";
}

export const PrinterService = {
  findAll: (query: PrinterQuery = {}) =>
    request<Paginated<Printer>>(`/printers${toSearchParams(query)}`),

  findById: (id: string) => request<Printer>(`/printers/${id}`),

  /** Printers of the logged-in user, newest first unless `sortBy` is set. */
  findMine: (query: ListQuery<MyPrinterSortField> = {}) =>
    request<Paginated<Printer>>(`/me/printers${toListSearch(query)}`, {
      auth: true,
    }),

  create: (input: PrinterInput) =>
    request<Printer>("/printers", {
      method: "POST",
      body: JSON.stringify(input),
      auth: true,
    }),

  update: (id: string, input: PrinterInput) =>
    request<Printer>(`/printers/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
      auth: true,
    }),

  deleteById: (id: string) =>
    request<null>(`/printers/${id}`, { method: "DELETE", auth: true }),
};
