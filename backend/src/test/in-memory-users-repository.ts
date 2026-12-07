import { randomUUID } from "node:crypto";
import type { UserSortField } from "../modules/users/users.dto.ts";
import type { NewUser, User } from "../modules/users/users.model.ts";
import type { UsersRepository } from "../modules/users/users.repository.ts";
import { NotFoundError } from "../shared/errors/index.ts";
import type { PageRequest, PageResult } from "../shared/types/paginated.ts";
import type { SortRequest } from "../shared/types/sort.ts";
import { toSkipTake } from "../shared/utils/pagination.ts";
import { compareValues } from "./in-memory-printers-repository.ts";

/** Test double with the same public methods as `UsersRepository`, backed by an array. */
export class InMemoryUsersRepository {
  readonly users: User[] = [];
  /** Live printers of a user; `build-test-app.ts` links it to the printers fake. */
  printersCountOf: (userId: string) => number = (): number => 0;
  /** Links to the printers, print jobs and logins fakes, also set by `build-test-app.ts`. */
  hasAvailablePrinter: (userId: string) => boolean = (): boolean => false;
  hasPrintingJob: (userId: string) => boolean = (): boolean => false;
  hasLoginSince: (userId: string, since: Date) => boolean = (): boolean =>
    false;

  async findAll(
    page: PageRequest,
    sort: SortRequest<UserSortField>,
  ): Promise<PageResult<User>> {
    const { sortBy } = sort;
    const sorted = [...this.users];
    if (sortBy !== undefined) {
      const valueOf = (user: User): string | number =>
        sortBy === "printersCount"
          ? this.printersCountOf(user.id)
          : sortBy === "createdAt"
            ? user.createdAt.getTime()
            : user[sortBy];
      const sign = sort.order === "desc" ? -1 : 1;
      sorted.sort(
        (a: User, b: User): number =>
          sign *
          (compareValues(valueOf(a), valueOf(b)) || a.id.localeCompare(b.id)),
      );
    }
    const { skip, take } = toSkipTake(page);
    return { items: sorted.slice(skip, skip + take), total: sorted.length };
  }

  async countAll(): Promise<number> {
    return this.users.length;
  }

  async countActive(loggedInSince: Date): Promise<number> {
    return this.users.filter(
      (user: User): boolean =>
        this.hasAvailablePrinter(user.id) ||
        this.hasPrintingJob(user.id) ||
        this.hasLoginSince(user.id, loggedInSince),
    ).length;
  }

  async findById(id: string): Promise<User> {
    return this.findOrThrow((user: User): boolean => user.id === id);
  }

  async findByEmail(email: string): Promise<User> {
    return this.findOrThrow((user: User): boolean => user.email === email);
  }

  async existsByEmail(email: string): Promise<boolean> {
    return this.users.some((user: User): boolean => user.email === email);
  }

  async existsByUsername(username: string): Promise<boolean> {
    return this.users.some((user: User): boolean => user.username === username);
  }

  async create(input: NewUser): Promise<User> {
    const user: User = { ...input, id: randomUUID(), createdAt: new Date() };
    this.users.push(user);
    return user;
  }

  /** No interfaces yet, so the fake is handed to the container through a cast. */
  asUsersRepository(): UsersRepository {
    return this as unknown as UsersRepository;
  }

  private findOrThrow(predicate: (user: User) => boolean): User {
    const user = this.users.find(predicate);
    if (!user) throw new NotFoundError("User not found");
    return user;
  }
}
