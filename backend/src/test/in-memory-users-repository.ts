import { randomUUID } from "node:crypto";
import type { NewUser, User } from "../modules/users/users.model.ts";
import type { UsersRepository } from "../modules/users/users.repository.ts";
import { NotFoundError } from "../shared/errors/index.ts";
import type { PageRequest, PageResult } from "../shared/types/paginated.ts";
import { toSkipTake } from "../shared/utils/pagination.ts";

/** Test double with the same public methods as `UsersRepository`, backed by an array. */
export class InMemoryUsersRepository {
  readonly users: User[] = [];

  async findAll(page: PageRequest): Promise<PageResult<User>> {
    const { skip, take } = toSkipTake(page);
    return {
      items: this.users.slice(skip, skip + take),
      total: this.users.length,
    };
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
