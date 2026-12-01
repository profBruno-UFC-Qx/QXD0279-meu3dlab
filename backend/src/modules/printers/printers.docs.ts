import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi'
import { errorResponse } from '../../shared/docs/registry.ts'
import {
  PaginatedPrintersResponseDto,
  PrinterListQueryDto,
  PrinterParamsDto,
  PrinterResponseDto,
} from './printers.dto.ts'

export function registerPrintersDocs(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: 'get',
    path: '/printers',
    tags: ['Printers'],
    summary: 'List printers (public), with search, availability filter and sorting',
    request: { query: PrinterListQueryDto },
    responses: {
      200: {
        description: 'Paginated printers',
        content: { 'application/json': { schema: PaginatedPrintersResponseDto } },
      },
      400: errorResponse('Invalid query'),
    },
  })

  registry.registerPath({
    method: 'get',
    path: '/printers/{id}',
    tags: ['Printers'],
    summary: 'Get a printer by id (public)',
    request: { params: PrinterParamsDto },
    responses: {
      200: { description: 'The printer', content: { 'application/json': { schema: PrinterResponseDto } } },
      400: errorResponse('Invalid id'),
      404: errorResponse('Printer not found'),
    },
  })
}
