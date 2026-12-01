import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi'
import { errorResponse } from '../../shared/docs/registry.ts'
import { PaginatedPrintersResponseDto, PrinterListQueryDto } from './printers.dto.ts'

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
}
