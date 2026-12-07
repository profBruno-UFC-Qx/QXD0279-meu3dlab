import type { Repository, SelectQueryBuilder } from "typeorm";
import { NotFoundError } from "../../shared/errors/index.ts";
import type { PageRequest, PageResult } from "../../shared/types/paginated.ts";
import type { SortRequest } from "../../shared/types/sort.ts";
import { toSkipTake } from "../../shared/utils/pagination.ts";
import type { MyPrinterSortField, PrinterFilter } from "./printers.dto.ts";
import type { NewPrinter, Printer } from "./printers.model.ts";

/** Escapes LIKE wildcards so user input is matched literally. */
function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

export class PrintersRepository {
  private readonly repository: Repository<Printer>;

  constructor(repository: Repository<Printer>) {
    this.repository = repository;
  }

  async findAll(
    filter: PrinterFilter,
    page: PageRequest,
  ): Promise<PageResult<Printer>> {
    const query = this.repository
      .createQueryBuilder("printer")
      .innerJoinAndSelect("printer.owner", "owner");

    if (filter.q !== undefined) {
      query.andWhere("(printer.name ILIKE :q OR printer.model ILIKE :q)", {
        q: `%${escapeLike(filter.q)}%`,
      });
    }
    if (filter.available !== undefined) {
      query.andWhere("printer.available = :available", {
        available: filter.available,
      });
    }
    this.applySort(query, filter.sort);

    const { skip, take } = toSkipTake(page);
    const [items, total] = await query.skip(skip).take(take).getManyAndCount();
    return { items, total };
  }

  /** The owner's printers, newest first unless `sort.sortBy` is set; `id` breaks ties. */
  async findAllByOwner(
    ownerId: string,
    page: PageRequest,
    sort: SortRequest<MyPrinterSortField>,
  ): Promise<PageResult<Printer>> {
    const query = this.repository
      .createQueryBuilder("printer")
      .innerJoinAndSelect("printer.owner", "owner")
      .where("printer.ownerId = :ownerId", { ownerId });

    if (sort.sortBy === undefined) {
      query
        .orderBy("printer.createdAt", "DESC")
        .addOrderBy("printer.id", "DESC");
    } else {
      const direction = sort.order === "desc" ? "DESC" : "ASC";
      if (sort.sortBy === "name") {
        // Case-insensitive, so "bambu" and "Prusa" sort together.
        query
          .addSelect("LOWER(printer.name)", "sort_key")
          .orderBy("sort_key", direction);
      } else {
        query.orderBy(`printer.${sort.sortBy}`, direction);
      }
      query.addOrderBy("printer.id", direction);
    }

    const { skip, take } = toSkipTake(page);
    const [items, total] = await query.skip(skip).take(take).getManyAndCount();
    return { items, total };
  }

  /** Number of printers per owner id. Owners without printers are left out. */
  async countByOwners(ownerIds: string[]): Promise<Map<string, number>> {
    if (ownerIds.length === 0) return new Map();

    const rows = await this.repository
      .createQueryBuilder("printer")
      .select("printer.ownerId", "ownerId")
      .addSelect("COUNT(*)", "count")
      .where("printer.ownerId IN (:...ownerIds)", { ownerIds })
      .groupBy("printer.ownerId")
      .getRawMany<{ ownerId: string; count: string }>();

    return new Map(
      rows.map((row: { ownerId: string; count: string }): [string, number] => [
        row.ownerId,
        Number(row.count),
      ]),
    );
  }

  /** Throws `NotFoundError` when no printer has this id. */
  async findById(id: string): Promise<Printer> {
    const printer = await this.repository
      .createQueryBuilder("printer")
      .innerJoinAndSelect("printer.owner", "owner")
      .where("printer.id = :id", { id })
      .getOne();
    if (!printer) throw new NotFoundError("Printer not found");
    return printer;
  }

  existsByOwnerAndName(ownerId: string, name: string): Promise<boolean> {
    return this.repository.existsBy({ ownerId, name });
  }

  create(input: NewPrinter): Promise<Printer> {
    return this.repository.save(this.repository.create(input));
  }

  /** Throws `NotFoundError` when no printer has this id. */
  async update(id: string, changes: Partial<NewPrinter>): Promise<Printer> {
    await this.repository.update({ id }, changes);
    return this.findById(id);
  }

  /** Sets `deleted_at`; the row stays but every query above stops returning it. */
  async softDelete(id: string): Promise<void> {
    await this.repository.softDelete({ id });
  }

  private applySort(
    query: SelectQueryBuilder<Printer>,
    sort: PrinterFilter["sort"],
  ): void {
    switch (sort) {
      case "price_asc":
        query.orderBy("printer.price", "ASC").addOrderBy("printer.id", "ASC");
        break;
      case "price_desc":
        query.orderBy("printer.price", "DESC").addOrderBy("printer.id", "ASC");
        break;
      case "newest":
        query
          .orderBy("printer.createdAt", "DESC")
          .addOrderBy("printer.id", "DESC");
        break;
    }
  }
}
