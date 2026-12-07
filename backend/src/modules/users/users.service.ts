import type { PageRequest, Paginated } from "../../shared/types/paginated.ts";
import type { SortRequest } from "../../shared/types/sort.ts";
import { toPaginated } from "../../shared/utils/pagination.ts";
import type { Printer } from "../printers/printers.model.ts";
import type { PrintersService } from "../printers/printers.service.ts";
import type { UserSortField } from "./users.dto.ts";
import type { User } from "./users.model.ts";
import type { UsersRepository } from "./users.repository.ts";

/** A login this recent makes a user active. */
const ACTIVE_LOGIN_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export type UserWithPrinterCount = {
  user: User;
  printersCount: number;
};

export class UsersService {
  private readonly usersRepository: UsersRepository;
  private readonly printersService: PrintersService;

  constructor(
    usersRepository: UsersRepository,
    printersService: PrintersService,
  ) {
    this.usersRepository = usersRepository;
    this.printersService = printersService;
  }

  async list(
    page: PageRequest,
    sort: SortRequest<UserSortField>,
  ): Promise<Paginated<UserWithPrinterCount>> {
    const { items, total } = await this.usersRepository.findAll(page, sort);
    const counts = await this.printersService.countByOwners(
      items.map((user: User): string => user.id),
    );
    const withCounts = items.map((user: User): UserWithPrinterCount => ({
      user,
      printersCount: counts.get(user.id) ?? 0,
    }));
    return toPaginated(withCounts, total, page);
  }

  countAll(): Promise<number> {
    return this.usersRepository.countAll();
  }

  /** Active: has an available printer or a print being done, or logged in within the last 7 days. */
  countActive(): Promise<number> {
    return this.usersRepository.countActive(
      new Date(Date.now() - ACTIVE_LOGIN_WINDOW_MS),
    );
  }

  getById(id: string): Promise<User> {
    return this.usersRepository.findById(id);
  }

  /** Throws `NotFoundError` when no user has this id. */
  async listPrinters(
    userId: string,
    page: PageRequest,
  ): Promise<Paginated<Printer>> {
    await this.usersRepository.findById(userId);
    // No `sortBy`: the default order (newest first).
    return this.printersService.listByOwner(userId, page, { order: "asc" });
  }
}
