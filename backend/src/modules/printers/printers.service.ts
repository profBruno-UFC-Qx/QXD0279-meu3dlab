import { ConflictError, ForbiddenError } from "../../shared/errors/index.ts";
import type { AuthUser } from "../../shared/types/auth-user.ts";
import type { PageRequest, Paginated } from "../../shared/types/paginated.ts";
import type { SortRequest } from "../../shared/types/sort.ts";
import { toPaginated } from "../../shared/utils/pagination.ts";
import {
  OPEN_PRINT_JOB_STATUSES,
  PRINT_JOB_STATUS,
} from "../print-jobs/print-jobs.model.ts";
import type { PrintJobsRepository } from "../print-jobs/print-jobs.repository.ts";
import type {
  MyPrinterSortField,
  PrinterFilter,
  PrinterInput,
} from "./printers.dto.ts";
import type { Printer } from "./printers.model.ts";
import type { PrintersRepository } from "./printers.repository.ts";

export class PrintersService {
  private readonly printersRepository: PrintersRepository;
  // The repository, not the service: `PrintJobsService` depends on this class.
  private readonly printJobsRepository: PrintJobsRepository;

  constructor(
    printersRepository: PrintersRepository,
    printJobsRepository: PrintJobsRepository,
  ) {
    this.printersRepository = printersRepository;
    this.printJobsRepository = printJobsRepository;
  }

  async list(
    filter: PrinterFilter,
    page: PageRequest,
  ): Promise<Paginated<Printer>> {
    const { items, total } = await this.printersRepository.findAll(
      filter,
      page,
    );
    return toPaginated(items, total, page);
  }

  countByOwners(ownerIds: string[]): Promise<Map<string, number>> {
    return this.printersRepository.countByOwners(ownerIds);
  }

  async listByOwner(
    ownerId: string,
    page: PageRequest,
    sort: SortRequest<MyPrinterSortField>,
  ): Promise<Paginated<Printer>> {
    const { items, total } = await this.printersRepository.findAllByOwner(
      ownerId,
      page,
      sort,
    );
    return toPaginated(items, total, page);
  }

  getById(id: string): Promise<Printer> {
    return this.printersRepository.findById(id);
  }

  async create(ownerId: string, input: PrinterInput): Promise<Printer> {
    await this.assertNameFree(ownerId, input.name);
    const created = await this.printersRepository.create({ ...input, ownerId });
    // Reload so the response carries the owner relation.
    return this.printersRepository.findById(created.id);
  }

  async update(
    id: string,
    user: AuthUser,
    input: PrinterInput,
  ): Promise<Printer> {
    const printer = await this.printersRepository.findById(id);
    this.assertOwner(printer, user);
    if (input.name !== printer.name)
      await this.assertNameFree(printer.ownerId, input.name);
    if (input.available) await this.assertNotPrinting(id);
    return this.printersRepository.update(id, input);
  }

  async remove(id: string, user: AuthUser): Promise<void> {
    const printer = await this.printersRepository.findById(id);
    this.assertOwner(printer, user);
    await this.assertNoOpenJobs(id);
    await this.printersRepository.softDelete(id);
  }

  /** Only the owner can change or delete a printer. */
  private assertOwner(printer: Printer, user: AuthUser): void {
    if (printer.ownerId !== user.id) {
      throw new ForbiddenError("Only the owner can change this printer");
    }
  }

  /** A printer stays unavailable until its current job is done or canceled. */
  private async assertNotPrinting(id: string): Promise<void> {
    const printing = await this.printJobsRepository.existsByPrinterAndStatuses(
      id,
      [PRINT_JOB_STATUS.PRINTING],
    );
    if (printing) {
      throw new ConflictError("The printer is printing a job");
    }
  }

  /** The owner must finish, reject or cancel every job before deleting the printer. */
  private async assertNoOpenJobs(id: string): Promise<void> {
    const open = await this.printJobsRepository.existsByPrinterAndStatuses(
      id,
      OPEN_PRINT_JOB_STATUSES,
    );
    if (open) {
      throw new ConflictError("The printer has open print jobs");
    }
  }

  /** An owner can't have two printers with the same name. */
  private async assertNameFree(ownerId: string, name: string): Promise<void> {
    if (await this.printersRepository.existsByOwnerAndName(ownerId, name)) {
      throw new ConflictError("You already have a printer with this name");
    }
  }
}
