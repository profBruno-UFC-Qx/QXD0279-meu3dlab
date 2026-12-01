import { request } from '.'
import type { Paginated, Printer, PrinterQuery } from '@/types'

function toSearchParams(query: PrinterQuery): string {
  const params = new URLSearchParams()
  if (query.page && query.page > 1) params.set('page', String(query.page))
  if (query.q) params.set('q', query.q)
  if (query.available !== undefined) params.set('available', String(query.available))
  if (query.sort) params.set('sort', query.sort)
  const search = params.toString()
  return search ? `?${search}` : ''
}

export const PrinterService = {
  findAll: (query: PrinterQuery = {}) =>
    request<Paginated<Printer>>(`/printers${toSearchParams(query)}`),

  findById: (id: number | string) => request<Printer>(`/printers/${id}`),
}
