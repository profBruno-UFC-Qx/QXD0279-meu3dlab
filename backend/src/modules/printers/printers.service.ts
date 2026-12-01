import type { PageRequest, Paginated } from '../../shared/types/paginated.ts'
import { toPaginated } from '../../shared/utils/pagination.ts'
import type { PrinterFilter } from './printers.dto.ts'
import type { Printer } from './printers.model.ts'
import type { PrintersRepository } from './printers.repository.ts'

export class PrintersService {
  private readonly printersRepository: PrintersRepository

  constructor(printersRepository: PrintersRepository) {
    this.printersRepository = printersRepository
  }

  async list(filter: PrinterFilter, page: PageRequest): Promise<Paginated<Printer>> {
    const { items, total } = await this.printersRepository.findAll(filter, page)
    return toPaginated(items, total, page)
  }

  getById(id: string): Promise<Printer> {
    return this.printersRepository.findById(id)
  }
}
