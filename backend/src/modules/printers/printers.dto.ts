import { z } from "../../shared/docs/zod.ts";
import { PageQueryDto } from "../../shared/dto/page-query.dto.ts";
import { paginatedResponseDto } from "../../shared/dto/paginated-response.dto.ts";
import { SortOrderDto } from "../../shared/dto/sort-query.dto.ts";
import type { Printer } from "./printers.model.ts";

export const PRINTER_SORTS = ["newest", "price_asc", "price_desc"] as const;

export type PrinterSort = (typeof PRINTER_SORTS)[number];

export const PrinterListQueryDto = PageQueryDto.extend({
  q: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .optional()
    .openapi({ description: "Matches name or model" }),
  available: z
    .stringbool()
    .optional()
    .openapi({ description: "Only available (true) or busy (false) printers" }),
  sort: z.enum(PRINTER_SORTS).default("newest"),
});

export type PrinterListQuery = z.infer<typeof PrinterListQueryDto>;

/** Columns of `GET /me/printers` that can be sorted. */
export const MY_PRINTER_SORT_FIELDS = ["name", "price", "available"] as const;

export type MyPrinterSortField = (typeof MY_PRINTER_SORT_FIELDS)[number];

export const MyPrinterListQueryDto = PageQueryDto.extend({
  sortBy: z
    .enum(MY_PRINTER_SORT_FIELDS)
    .optional()
    .openapi({ description: "Omit for the default order (newest first)" }),
  order: SortOrderDto,
});

export type MyPrinterListQuery = z.infer<typeof MyPrinterListQueryDto>;

export const PrinterParamsDto = z.object({
  id: z.uuidv4().openapi({ param: { name: "id", in: "path" } }),
});

export type PrinterParams = z.infer<typeof PrinterParamsDto>;

/** Body of `POST /printers` and `PUT /printers/:id` (full replace). */
export const PrinterInputDto = z
  .object({
    name: z.string().trim().min(1).max(100),
    model: z.string().trim().min(1).max(100),
    description: z.string().trim().min(1).max(2000).nullable().default(null),
    price: z
      .number()
      .min(0)
      .max(99_999_999.99)
      .openapi({ description: "Price per hour" }),
    photoUrl: z.url().max(500).nullable().default(null),
    available: z.boolean().default(true),
  })
  .openapi("PrinterInput");

export type PrinterInput = z.infer<typeof PrinterInputDto>;

/** Filters applied by `PrintersRepository.findAll`. */
export type PrinterFilter = Pick<PrinterListQuery, "q" | "available" | "sort">;

export const PrinterResponseDto = z
  .object({
    id: z.uuid(),
    owner: z.object({ id: z.uuid(), username: z.string() }),
    name: z.string(),
    model: z.string(),
    description: z.string().nullable(),
    price: z.number().openapi({ description: "Price per hour" }),
    photoUrl: z.string().nullable(),
    available: z.boolean(),
    createdAt: z.iso.datetime(),
  })
  .openapi("Printer");

export type PrinterResponse = z.infer<typeof PrinterResponseDto>;

export const PaginatedPrintersResponseDto = paginatedResponseDto(
  PrinterResponseDto,
  "PaginatedPrinters",
);

/** Exposes only the owner's id and username, and serializes dates. */
export function toPrinterResponse(printer: Printer): PrinterResponse {
  return {
    id: printer.id,
    owner: { id: printer.owner.id, username: printer.owner.username },
    name: printer.name,
    model: printer.model,
    description: printer.description,
    price: printer.price,
    photoUrl: printer.photoUrl,
    available: printer.available,
    createdAt: printer.createdAt.toISOString(),
  };
}
