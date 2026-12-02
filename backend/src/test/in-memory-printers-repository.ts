import { randomUUID } from "node:crypto";
import type {
  MyPrinterSortField,
  PrinterFilter,
} from "../modules/printers/printers.dto.ts";
import type {
  NewPrinter,
  Printer,
} from "../modules/printers/printers.model.ts";
import type { PrintersRepository } from "../modules/printers/printers.repository.ts";
import { NotFoundError } from "../shared/errors/index.ts";
import type { PageRequest, PageResult } from "../shared/types/paginated.ts";
import type { SortRequest } from "../shared/types/sort.ts";
import { toSkipTake } from "../shared/utils/pagination.ts";
import type { InMemoryUsersRepository } from "./in-memory-users-repository.ts";

/** Ascending order for the column types the fakes sort by. */
export function compareValues(
  a: string | number | boolean,
  b: string | number | boolean,
): number {
  if (typeof a === "string" && typeof b === "string") return a.localeCompare(b);
  return Number(a) - Number(b);
}

/** Test double with the same public methods as `PrintersRepository`, backed by an array. */
export class InMemoryPrintersRepository {
  readonly printers: Printer[] = [];
  private readonly usersRepository: InMemoryUsersRepository;

  constructor(usersRepository: InMemoryUsersRepository) {
    this.usersRepository = usersRepository;
  }

  async findAll(
    filter: PrinterFilter,
    page: PageRequest,
  ): Promise<PageResult<Printer>> {
    const q = filter.q?.toLowerCase();
    const matches = this.live()
      .filter(
        (printer: Printer): boolean =>
          q === undefined ||
          printer.name.toLowerCase().includes(q) ||
          printer.model.toLowerCase().includes(q),
      )
      .filter(
        (printer: Printer): boolean =>
          filter.available === undefined ||
          printer.available === filter.available,
      )
      .sort((a: Printer, b: Printer): number => {
        switch (filter.sort) {
          case "price_asc":
            return a.price - b.price || a.id.localeCompare(b.id);
          case "price_desc":
            return b.price - a.price || a.id.localeCompare(b.id);
          case "newest":
            // Rows created in the same millisecond: the later insert is the newer one.
            return (
              b.createdAt.getTime() - a.createdAt.getTime() ||
              this.printers.indexOf(b) - this.printers.indexOf(a)
            );
        }
      });

    const { skip, take } = toSkipTake(page);
    return { items: matches.slice(skip, skip + take), total: matches.length };
  }

  async findAllByOwner(
    ownerId: string,
    page: PageRequest,
    sort: SortRequest<MyPrinterSortField>,
  ): Promise<PageResult<Printer>> {
    const mine = this.live()
      .filter((printer: Printer): boolean => printer.ownerId === ownerId)
      .reverse();
    const { sortBy } = sort;
    if (sortBy !== undefined) {
      const sign = sort.order === "desc" ? -1 : 1;
      mine.sort(
        (a: Printer, b: Printer): number =>
          sign *
          (compareValues(a[sortBy], b[sortBy]) || a.id.localeCompare(b.id)),
      );
    }
    const { skip, take } = toSkipTake(page);
    return { items: mine.slice(skip, skip + take), total: mine.length };
  }

  async countByOwners(ownerIds: string[]): Promise<Map<string, number>> {
    const counts = new Map<string, number>();
    for (const printer of this.live()) {
      if (ownerIds.includes(printer.ownerId)) {
        counts.set(printer.ownerId, (counts.get(printer.ownerId) ?? 0) + 1);
      }
    }
    return counts;
  }

  async findById(id: string): Promise<Printer> {
    const printer = this.live().find(
      (candidate: Printer): boolean => candidate.id === id,
    );
    if (!printer) throw new NotFoundError("Printer not found");
    return printer;
  }

  async existsByOwnerAndName(ownerId: string, name: string): Promise<boolean> {
    return this.live().some(
      (printer: Printer): boolean =>
        printer.ownerId === ownerId && printer.name === name,
    );
  }

  async create(input: NewPrinter): Promise<Printer> {
    const owner = await this.usersRepository.findById(input.ownerId);
    const printer: Printer = {
      ...input,
      owner,
      id: randomUUID(),
      createdAt: new Date(),
      deletedAt: null,
    };
    this.printers.push(printer);
    return printer;
  }

  async update(id: string, changes: Partial<NewPrinter>): Promise<Printer> {
    const printer = await this.findById(id);
    Object.assign(printer, changes);
    return printer;
  }

  async softDelete(id: string): Promise<void> {
    const printer = await this.findById(id);
    printer.deletedAt = new Date();
  }

  /** Rows not soft-deleted, like TypeORM does for entities with a `deleteDate` column. */
  private live(): Printer[] {
    return this.printers.filter(
      (printer: Printer): boolean => printer.deletedAt === null,
    );
  }

  /** No interfaces yet, so the fake is handed to the container through a cast. */
  asPrintersRepository(): PrintersRepository {
    return this as unknown as PrintersRepository;
  }
}
