import { ConflictError } from '../../shared/errors/index.ts'
import type { PageRequest, Paginated } from '../../shared/types/paginated.ts'
import { toPaginated } from '../../shared/utils/pagination.ts'
import type { PrinterFilter, PrinterInput } from './printers.dto.ts'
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

  async listMine(ownerId: string, page: PageRequest): Promise<Paginated<Printer>> {
    const { items, total } = await this.printersRepository.findAllByOwner(ownerId, page)
    return toPaginated(items, total, page)
  }

  getById(id: string): Promise<Printer> {
    return this.printersRepository.findById(id)
  }

  async create(ownerId: string, input: PrinterInput): Promise<Printer> {
    await this.assertNameFree(ownerId, input.name)
    const created = await this.printersRepository.create({ ...input, ownerId })
    // Reload so the response carries the owner relation.
    return this.printersRepository.findById(created.id)
  }

  /** An owner can't have two printers with the same name. */
  private async assertNameFree(ownerId: string, name: string): Promise<void> {
    if (await this.printersRepository.existsByOwnerAndName(ownerId, name)) {
      throw new ConflictError('You already have a printer with this name')
    }
  }
}
