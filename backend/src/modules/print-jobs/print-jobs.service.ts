import { ConflictError, ForbiddenError } from "../../shared/errors/index.ts";
import type { AuthUser } from "../../shared/types/auth-user.ts";
import type { PageRequest, Paginated } from "../../shared/types/paginated.ts";
import type { SortRequest } from "../../shared/types/sort.ts";
import { toPaginated } from "../../shared/utils/pagination.ts";
import type { Printer } from "../printers/printers.model.ts";
import type { PrintersService } from "../printers/printers.service.ts";
import type { PrintJobInput, ReceivedJobSortField } from "./print-jobs.dto.ts";
import {
  PRINT_JOB_STATUS,
  type PrintJob,
  type PrintJobStatus,
} from "./print-jobs.model.ts";
import type { PrintJobsRepository } from "./print-jobs.repository.ts";

type Actor = "owner" | "client";

/** Current status → next status → who can make the change. Anything else is refused. */
const TRANSITIONS: Record<
  PrintJobStatus,
  Partial<Record<PrintJobStatus, Actor>>
> = {
  pending: { accepted: "owner", rejected: "owner" },
  accepted: {
    printing: "owner",
    canceled_by_owner: "owner",
    canceled_by_client: "client",
  },
  printing: { done: "owner", canceled_by_owner: "owner" },
  done: {},
  rejected: {},
  canceled_by_owner: {},
  canceled_by_client: {},
};

export class PrintJobsService {
  private readonly printJobsRepository: PrintJobsRepository;
  private readonly printersService: PrintersService;

  constructor(
    printJobsRepository: PrintJobsRepository,
    printersService: PrintersService,
  ) {
    this.printJobsRepository = printJobsRepository;
    this.printersService = printersService;
  }

  async create(
    printerId: string,
    client: AuthUser,
    input: PrintJobInput,
  ): Promise<PrintJob> {
    const printer = await this.printersService.getById(printerId);
    if (printer.ownerId === client.id) {
      throw new ForbiddenError("You can't hire your own printer");
    }
    if (!printer.available) {
      throw new ConflictError("The printer is not available");
    }
    return this.printJobsRepository.create({
      printerId,
      ownerId: printer.ownerId,
      clientId: client.id,
      description: input.description,
    });
  }

  async listByClient(
    clientId: string,
    page: PageRequest,
  ): Promise<Paginated<PrintJob>> {
    const { items, total } = await this.printJobsRepository.findAllByClient(
      clientId,
      page,
    );
    return toPaginated(items, total, page);
  }

  /** Jobs of every printer of the owner. */
  async listByOwner(
    ownerId: string,
    page: PageRequest,
    sort: SortRequest<ReceivedJobSortField>,
  ): Promise<Paginated<PrintJob>> {
    const { items, total } = await this.printJobsRepository.findAllByOwner(
      ownerId,
      page,
      sort,
    );
    return toPaginated(items, total, page);
  }

  countByStatus(): Promise<Record<PrintJobStatus, number>> {
    return this.printJobsRepository.countByStatus();
  }

  async changeStatus(
    id: string,
    user: AuthUser,
    status: PrintJobStatus,
  ): Promise<PrintJob> {
    const job = await this.printJobsRepository.findById(id);
    this.assertCanChange(job, user, status);
    return this.printJobsRepository.changeStatus(
      job,
      {
        status,
        doneAt: status === PRINT_JOB_STATUS.DONE ? new Date() : null,
      },
      this.printerChanges(job.status, status),
    );
  }

  /** The client withdraws a request the owner hasn't answered yet. */
  async remove(id: string, user: AuthUser): Promise<void> {
    const job = await this.printJobsRepository.findById(id);
    if (job.clientId !== user.id) {
      throw new ForbiddenError("Only the client can delete this print job");
    }
    await this.printJobsRepository.deletePending(id);
  }

  /** 403 when the user can't act on the job now, 409 when the job can't take this status. */
  private assertCanChange(
    job: PrintJob,
    user: AuthUser,
    status: PrintJobStatus,
  ): void {
    const actor = this.actorOf(job, user);
    const allowed = TRANSITIONS[job.status];
    const actors = Object.values(allowed);

    if (actors.length > 0 && !actors.includes(actor)) {
      throw new ForbiddenError(
        `Only the ${actors[0]} can change a ${job.status} print job`,
      );
    }
    const requiredActor = allowed[status];
    if (requiredActor === undefined) {
      throw new ConflictError(
        `A ${job.status} print job can't become ${status}`,
      );
    }
    if (requiredActor !== actor) {
      throw new ForbiddenError(
        `Only the ${requiredActor} can set the status to ${status}`,
      );
    }
  }

  private actorOf(job: PrintJob, user: AuthUser): Actor {
    if (job.ownerId === user.id) return "owner";
    if (job.clientId === user.id) return "client";
    throw new ForbiddenError("This print job isn't yours");
  }

  /** The printer is busy exactly while one of its jobs is printing. */
  private printerChanges(
    from: PrintJobStatus,
    to: PrintJobStatus,
  ): Partial<Pick<Printer, "available">> {
    if (to === PRINT_JOB_STATUS.PRINTING) return { available: false };
    if (from === PRINT_JOB_STATUS.PRINTING) return { available: true };
    return {};
  }
}
