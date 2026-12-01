import { z } from '../../shared/docs/zod.ts'
import { PageQueryDto } from '../../shared/dto/page-query.dto.ts'
import type { Printer } from './printers.model.ts'

export const PRINTER_SORTS = ['newest', 'price_asc', 'price_desc'] as const

export type PrinterSort = (typeof PRINTER_SORTS)[number]

export const PrinterListQueryDto = PageQueryDto.extend({
  q: z.string().trim().min(1).max(100).optional().openapi({ description: 'Matches name or model' }),
  available: z.stringbool().optional().openapi({ description: 'Only available (true) or busy (false) printers' }),
  sort: z.enum(PRINTER_SORTS).default('newest'),
})

export type PrinterListQuery = z.infer<typeof PrinterListQueryDto>

export const PrinterParamsDto = z.object({
  id: z.coerce.number().int().positive().openapi({ param: { name: 'id', in: 'path' } }),
})

export type PrinterParams = z.infer<typeof PrinterParamsDto>

/** Filters applied by `PrintersRepository.findAll`. */
export type PrinterFilter = Pick<PrinterListQuery, 'q' | 'available' | 'sort'>

export const PrinterResponseDto = z
  .object({
    id: z.number().int(),
    owner: z.object({ id: z.number().int(), username: z.string() }),
    name: z.string(),
    model: z.string(),
    description: z.string(),
    price: z.number().openapi({ description: 'Price per hour' }),
    photoUrl: z.string().nullable(),
    available: z.boolean(),
    createdAt: z.iso.datetime(),
  })
  .openapi('Printer')

export type PrinterResponse = z.infer<typeof PrinterResponseDto>

export const PaginatedPrintersResponseDto = z
  .object({
    data: z.array(PrinterResponseDto),
    page: z.number().int(),
    pageSize: z.number().int(),
    total: z.number().int(),
  })
  .openapi('PaginatedPrinters')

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
  }
}
