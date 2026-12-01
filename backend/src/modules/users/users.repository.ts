import type { Repository } from "typeorm";
import { NotFoundError } from "../../shared/errors/index.ts";
import type { PageRequest, PageResult } from "../../shared/types/paginated.ts";
import { toSkipTake } from "../../shared/utils/pagination.ts";
import type { NewUser, User } from "./users.model.ts";

export class UsersRepository {
  private readonly repository: Repository<User>;

  constructor(repository: Repository<User>) {
    this.repository = repository;
  }

  async findAll(page: PageRequest): Promise<PageResult<User>> {
    const [items, total] = await this.repository.findAndCount({
      order: { createdAt: "ASC", id: "ASC" },
      ...toSkipTake(page),
    });
    return { items, total };
  }

  /** Throws `NotFoundError` when no user has this id. */
  async findById(id: string): Promise<User> {
    const user = await this.repository.findOneBy({ id });
    if (!user) throw new NotFoundError("User not found");
    return user;
  }

  /** Throws `NotFoundError` when no user has this email. */
  async findByEmail(email: string): Promise<User> {
    const user = await this.repository.findOneBy({ email });
    if (!user) throw new NotFoundError("User not found");
    return user;
  }

  existsByEmail(email: string): Promise<boolean> {
    return this.repository.existsBy({ email });
  }

  existsByUsername(username: string): Promise<boolean> {
    return this.repository.existsBy({ username });
  }

  create(input: NewUser): Promise<User> {
    return this.repository.save(this.repository.create(input));
  }
}
