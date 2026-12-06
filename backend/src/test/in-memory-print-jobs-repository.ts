import { randomUUID } from "node:crypto";
import type { ReceivedJobSortField } from "../modules/print-jobs/print-jobs.dto.ts";
import {
  PRINT_JOB_STATUS,
  type NewPrintJob,
  type PrintJob,
  type PrintJobStatus,
} from "../modules/print-jobs/print-jobs.model.ts";
import type { PrintJobsRepository } from "../modules/print-jobs/print-jobs.repository.ts";
import type { Printer } from "../modules/printers/printers.model.ts";
import { ConflictError, NotFoundError } from "../shared/errors/index.ts";
import type { PageRequest, PageResult } from "../shared/types/paginated.ts";
import type { SortRequest } from "../shared/types/sort.ts";
import { toSkipTake } from "../shared/utils/pagination.ts";
import {
  compareValues,
  type InMemoryPrintersRepository,
} from "./in-memory-printers-repository.ts";
import type { InMemoryUsersRepository } from "./in-memory-users-repository.ts";

/** Test double with the same public methods as `PrintJobsRepository`, backed by an array. */
export class InMemoryPrintJobsRepository {
  readonly jobs: PrintJob[] = [];
  private readonly usersRepository: InMemoryUsersRepository;
  private readonly printersRepository: InMemoryPrintersRepository;

  constructor(
    usersRepository: InMemoryUsersRepository,
    printersRepository: InMemoryPrintersRepository,
  ) {
    this.usersRepository = usersRepository;
    this.printersRepository = printersRepository;
  }

  async findAllByClient(
    clientId: string,
    page: PageRequest,
  ): Promise<PageResult<PrintJob>> {
    const matches = this.jobs
      .filter((job: PrintJob): boolean => job.clientId === clientId)
      .reverse();
    return this.toPage(matches, page);
  }

  async findAllByOwner(
    ownerId: string,
    page: PageRequest,
    sort: SortRequest<ReceivedJobSortField>,
  ): Promise<PageResult<PrintJob>> {
    const statuses: PrintJobStatus[] = Object.values(PRINT_JOB_STATUS);
    const keyOf = (job: PrintJob): string | number => {
      switch (sort.sortBy) {
        case undefined:
        case "printer":
          return `${job.printer.name.toLowerCase()} ${job.printerId}`;
        case "client":
          return job.client.username.toLowerCase();
        case "status":
          return statuses.indexOf(job.status);
        case "createdAt":
        case "updatedAt":
          return job[sort.sortBy].getTime();
      }
    };
    const sign = sort.sortBy !== undefined && sort.order === "desc" ? -1 : 1;
    const matches = this.jobs
      .filter((job: PrintJob): boolean => job.ownerId === ownerId)
      .sort(
        (a: PrintJob, b: PrintJob): number =>
          sign * compareValues(keyOf(a), keyOf(b)) ||
          b.updatedAt.getTime() - a.updatedAt.getTime(),
      );
    return this.toPage(matches, page);
  }

  async findById(id: string): Promise<PrintJob> {
    const job = this.jobs.find(
      (candidate: PrintJob): boolean => candidate.id === id,
    );
    if (!job) throw new NotFoundError("Print job not found");
    return job;
  }

  async countByStatus(): Promise<Record<PrintJobStatus, number>> {
    const counts: Record<PrintJobStatus, number> = {
      pending: 0,
      accepted: 0,
      printing: 0,
      done: 0,
      rejected: 0,
      canceled_by_owner: 0,
      canceled_by_client: 0,
    };
    for (const job of this.jobs) counts[job.status]++;
    return counts;
  }

  async existsByPrinterAndStatuses(
    printerId: string,
    statuses: readonly PrintJobStatus[],
  ): Promise<boolean> {
    return this.jobs.some(
      (job: PrintJob): boolean =>
        job.printerId === printerId && statuses.includes(job.status),
    );
  }

  async create(input: NewPrintJob): Promise<PrintJob> {
    const job: PrintJob = {
      ...input,
      id: randomUUID(),
      printer: await this.printersRepository.findById(input.printerId),
      owner: await this.usersRepository.findById(input.ownerId),
      client: await this.usersRepository.findById(input.clientId),
      status: PRINT_JOB_STATUS.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
      doneAt: null,
    };
    this.jobs.push(job);
    return job;
  }

  async changeStatus(
    job: PrintJob,
    changes: Pick<PrintJob, "status" | "doneAt">,
    printerChanges: Partial<Pick<Printer, "available">>,
  ): Promise<PrintJob> {
    // Same rule as the partial unique index on `print_jobs`.
    if (
      changes.status === PRINT_JOB_STATUS.PRINTING &&
      (await this.existsByPrinterAndStatuses(job.printerId, [changes.status]))
    ) {
      throw new ConflictError("The printer is already printing another job");
    }
    const stored = await this.findById(job.id);
    Object.assign(stored, changes, { updatedAt: new Date() });
    Object.assign(stored.printer, printerChanges);
    return stored;
  }

  async deletePending(id: string): Promise<void> {
    const index = this.jobs.findIndex(
      (job: PrintJob): boolean =>
        job.id === id && job.status === PRINT_JOB_STATUS.PENDING,
    );
    if (index === -1) {
      throw new ConflictError("Only pending print jobs can be deleted");
    }
    this.jobs.splice(index, 1);
  }

  /** No interfaces yet, so the fake is handed to the container through a cast. */
  asPrintJobsRepository(): PrintJobsRepository {
    return this as unknown as PrintJobsRepository;
  }

  private toPage(matches: PrintJob[], page: PageRequest): PageResult<PrintJob> {
    const { skip, take } = toSkipTake(page);
    return { items: matches.slice(skip, skip + take), total: matches.length };
  }
}
