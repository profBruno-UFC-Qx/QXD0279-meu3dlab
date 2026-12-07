import {
  In,
  QueryFailedError,
  type EntityManager,
  type Repository,
  type SelectQueryBuilder,
} from "typeorm";
import { ConflictError, NotFoundError } from "../../shared/errors/index.ts";
import type { PageRequest, PageResult } from "../../shared/types/paginated.ts";
import type { SortRequest } from "../../shared/types/sort.ts";
import { toSkipTake } from "../../shared/utils/pagination.ts";
import { PrinterSchema, type Printer } from "../printers/printers.model.ts";
import type { ReceivedJobSortField } from "./print-jobs.dto.ts";
import {
  PRINT_JOB_STATUS,
  PrintJobSchema,
  type NewPrintJob,
  type PrintJob,
  type PrintJobStatus,
} from "./print-jobs.model.ts";

const PG_UNIQUE_VIOLATION = "23505";

function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof QueryFailedError &&
    "code" in error.driverError &&
    error.driverError.code === PG_UNIQUE_VIOLATION
  );
}

export class PrintJobsRepository {
  private readonly repository: Repository<PrintJob>;

  constructor(repository: Repository<PrintJob>) {
    this.repository = repository;
  }

  /** Jobs requested by the client, newest first. */
  findAllByClient(
    clientId: string,
    page: PageRequest,
  ): Promise<PageResult<PrintJob>> {
    return this.findPage(
      this.queryWithRelations()
        .where("job.clientId = :clientId", { clientId })
        .orderBy("job.createdAt", "DESC")
        .addOrderBy("job.id", "DESC"),
      page,
    );
  }

  /**
   * Jobs of every printer of the owner. Without `sort.sortBy`, grouped by printer
   * name, latest update first.
   */
  findAllByOwner(
    ownerId: string,
    page: PageRequest,
    sort: SortRequest<ReceivedJobSortField>,
  ): Promise<PageResult<PrintJob>> {
    const query = this.queryWithRelations().where("job.ownerId = :ownerId", {
      ownerId,
    });
    // `order` only applies to a chosen column.
    const direction =
      sort.sortBy !== undefined && sort.order === "desc" ? "DESC" : "ASC";

    switch (sort.sortBy) {
      case undefined:
      case "printer":
        // Case-insensitive; the id keeps printers with the same name apart.
        query
          .addSelect("LOWER(printer.name)", "sort_key")
          .orderBy("sort_key", direction)
          .addOrderBy("printer.id", direction);
        break;
      case "client":
        query
          .addSelect("LOWER(client.username)", "sort_key")
          .orderBy("sort_key", direction);
        break;
      case "status":
        // In the order a job goes through them, not alphabetical.
        query
          .addSelect(
            "array_position(CAST(:statuses AS varchar[]), job.status)",
            "sort_key",
          )
          .setParameter("statuses", Object.values(PRINT_JOB_STATUS))
          .orderBy("sort_key", direction);
        break;
      case "createdAt":
        query.orderBy("job.createdAt", direction);
        break;
      case "updatedAt":
        query.orderBy("job.updatedAt", direction);
        break;
    }
    if (sort.sortBy !== "updatedAt") query.addOrderBy("job.updatedAt", "DESC");
    return this.findPage(query.addOrderBy("job.id", "DESC"), page);
  }

  /** Throws `NotFoundError` when no job has this id. */
  async findById(id: string): Promise<PrintJob> {
    const job = await this.queryWithRelations()
      .where("job.id = :id", { id })
      .getOne();
    if (!job) throw new NotFoundError("Print job not found");
    return job;
  }

  /** Number of jobs in each status, 0 included. */
  async countByStatus(): Promise<Record<PrintJobStatus, number>> {
    const rows = await this.repository
      .createQueryBuilder("job")
      .select("job.status", "status")
      .addSelect("COUNT(*)", "count")
      .groupBy("job.status")
      .getRawMany<{ status: PrintJobStatus; count: string }>();

    const counts: Record<PrintJobStatus, number> = {
      pending: 0,
      accepted: 0,
      printing: 0,
      done: 0,
      rejected: 0,
      canceled_by_owner: 0,
      canceled_by_client: 0,
    };
    for (const row of rows) counts[row.status] = Number(row.count);
    return counts;
  }

  existsByPrinterAndStatuses(
    printerId: string,
    statuses: readonly PrintJobStatus[],
  ): Promise<boolean> {
    return this.repository.existsBy({ printerId, status: In([...statuses]) });
  }

  async create(input: NewPrintJob): Promise<PrintJob> {
    const created = await this.repository.save(this.repository.create(input));
    // Reload so the job carries its relations.
    return this.findById(created.id);
  }

  /**
   * Changes the job's status and its printer together, or neither. Throws
   * `ConflictError` when the job's status changed since `job` was read, or when
   * the printer is already printing another job.
   */
  async changeStatus(
    job: PrintJob,
    changes: Pick<PrintJob, "status" | "doneAt">,
    printerChanges: Partial<Pick<Printer, "available">>,
  ): Promise<PrintJob> {
    try {
      await this.repository.manager.transaction(
        async (manager: EntityManager): Promise<void> => {
          const result = await manager.update(
            PrintJobSchema,
            { id: job.id, status: job.status },
            changes,
          );
          if (result.affected !== 1) {
            throw new ConflictError("The print job has changed; reload it");
          }
          if (printerChanges.available !== undefined) {
            await manager.update(
              PrinterSchema,
              { id: job.printerId },
              printerChanges,
            );
          }
        },
      );
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictError("The printer is already printing another job");
      }
      throw error;
    }
    return this.findById(job.id);
  }

  /** Throws `ConflictError` when the job is no longer pending. */
  async deletePending(id: string): Promise<void> {
    const result = await this.repository.delete({
      id,
      status: PRINT_JOB_STATUS.PENDING,
    });
    if (result.affected !== 1) {
      throw new ConflictError("Only pending print jobs can be deleted");
    }
  }

  /** `withDeleted` comes before the joins, so jobs of deleted printers still load. */
  private queryWithRelations(): SelectQueryBuilder<PrintJob> {
    return this.repository
      .createQueryBuilder("job")
      .withDeleted()
      .innerJoinAndSelect("job.printer", "printer")
      .innerJoinAndSelect("job.owner", "owner")
      .innerJoinAndSelect("job.client", "client");
  }

  private async findPage(
    query: SelectQueryBuilder<PrintJob>,
    page: PageRequest,
  ): Promise<PageResult<PrintJob>> {
    const { skip, take } = toSkipTake(page);
    const [items, total] = await query.skip(skip).take(take).getManyAndCount();
    return { items, total };
  }
}
