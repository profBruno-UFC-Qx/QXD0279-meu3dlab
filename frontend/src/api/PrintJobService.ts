import { request } from ".";
import { toListSearch } from "./list-query";
import type {
  ListQuery,
  Paginated,
  PrintJob,
  PrintJobStatus,
  ReceivedJobSortField,
} from "@/types";

export const PrintJobService = {
  create: (printerId: string, description: string) =>
    request<PrintJob>(`/printers/${printerId}/jobs`, {
      method: "POST",
      body: JSON.stringify({ description }),
      auth: true,
    }),

  /** Jobs the logged-in user requested, newest first. */
  findMine: (query: ListQuery<never> = {}) =>
    request<Paginated<PrintJob>>(`/me/jobs${toListSearch(query)}`, {
      auth: true,
    }),

  /** Jobs of all the logged-in user's printers, by printer and latest update unless `sortBy` is set. */
  findReceived: (query: ListQuery<ReceivedJobSortField> = {}) =>
    request<Paginated<PrintJob>>(`/me/received-jobs${toListSearch(query)}`, {
      auth: true,
    }),

  updateStatus: (id: string, status: PrintJobStatus) =>
    request<PrintJob>(`/jobs/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
      auth: true,
    }),

  deleteById: (id: string) =>
    request<null>(`/jobs/${id}`, { method: "DELETE", auth: true }),
};
