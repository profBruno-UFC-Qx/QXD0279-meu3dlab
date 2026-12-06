import { z } from "../../shared/docs/zod.ts";
import { PageQueryDto } from "../../shared/dto/page-query.dto.ts";
import { paginatedResponseDto } from "../../shared/dto/paginated-response.dto.ts";
import { SortOrderDto } from "../../shared/dto/sort-query.dto.ts";
import {
  PRINT_JOB_STATUS,
  type PrintJob,
  type PrintJobStatus,
} from "./print-jobs.model.ts";

export const PrintJobParamsDto = z.object({
  id: z.uuidv4().openapi({ param: { name: "id", in: "path" } }),
});

export type PrintJobParams = z.infer<typeof PrintJobParamsDto>;

/** Columns of `GET /me/received-jobs` that can be sorted. */
export const RECEIVED_JOB_SORT_FIELDS = [
  "printer",
  "client",
  "status",
  "createdAt",
  "updatedAt",
] as const;

export type ReceivedJobSortField = (typeof RECEIVED_JOB_SORT_FIELDS)[number];

export const ReceivedJobListQueryDto = PageQueryDto.extend({
  sortBy: z.enum(RECEIVED_JOB_SORT_FIELDS).optional().openapi({
    description:
      "Omit for the default order (printer name, then latest update first)",
  }),
  order: SortOrderDto,
});

export type ReceivedJobListQuery = z.infer<typeof ReceivedJobListQueryDto>;

/** Body of `POST /printers/:id/jobs`. */
export const PrintJobInputDto = z
  .object({ description: z.string().trim().min(1).max(2000) })
  .openapi("PrintJobInput");

export type PrintJobInput = z.infer<typeof PrintJobInputDto>;

/** Body of `PATCH /jobs/:id/status`. A job never goes back to `pending`. */
export const PrintJobStatusInputDto = z
  .object({
    status: z.enum(PRINT_JOB_STATUS).exclude(["PENDING"]),
  })
  .openapi("PrintJobStatusInput");

export type PrintJobStatusInput = z.infer<typeof PrintJobStatusInputDto>;

const SharedPhoneDto = z.string().nullable().openapi({
  description: "Only while accepted, printing or done; null otherwise",
});

const PrintJobUserDto = z.object({ id: z.uuid(), username: z.string() });

export const PrintJobResponseDto = z
  .object({
    id: z.uuid(),
    printer: z.object({ id: z.uuid(), name: z.string(), model: z.string() }),
    owner: PrintJobUserDto,
    client: PrintJobUserDto,
    description: z.string(),
    status: z.enum(PRINT_JOB_STATUS),
    ownerPhone: SharedPhoneDto,
    clientPhone: SharedPhoneDto,
    createdAt: z.iso.datetime(),
    updatedAt: z.iso
      .datetime()
      .openapi({ description: "Creation or latest status change" }),
    doneAt: z.iso
      .datetime()
      .nullable()
      .openapi({ description: "When the job was done; null until then" }),
  })
  .openapi("PrintJob");

export type PrintJobResponse = z.infer<typeof PrintJobResponseDto>;

export const PaginatedPrintJobsResponseDto = paginatedResponseDto(
  PrintJobResponseDto,
  "PaginatedPrintJobs",
);

/** Accepting a job is what shares the owner's and the client's phones with each other. */
const PHONE_VISIBLE_STATUSES: readonly PrintJobStatus[] = [
  PRINT_JOB_STATUS.ACCEPTED,
  PRINT_JOB_STATUS.PRINTING,
  PRINT_JOB_STATUS.DONE,
];

/** Exposes only ids and names, plus both phones once the job is accepted. */
export function toPrintJobResponse(job: PrintJob): PrintJobResponse {
  const sharesPhones = PHONE_VISIBLE_STATUSES.includes(job.status);
  return {
    id: job.id,
    printer: {
      id: job.printer.id,
      name: job.printer.name,
      model: job.printer.model,
    },
    owner: { id: job.owner.id, username: job.owner.username },
    client: { id: job.client.id, username: job.client.username },
    description: job.description,
    status: job.status,
    ownerPhone: sharesPhones ? job.owner.phone : null,
    clientPhone: sharesPhones ? job.client.phone : null,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString(),
    doneAt: job.doneAt?.toISOString() ?? null,
  };
}
