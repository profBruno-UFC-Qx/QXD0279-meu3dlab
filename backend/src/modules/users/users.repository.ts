import type { Repository } from "typeorm";
import { NotFoundError } from "../../shared/errors/index.ts";
import type { PageRequest, PageResult } from "../../shared/types/paginated.ts";
import type { SortRequest } from "../../shared/types/sort.ts";
import { toSkipTake } from "../../shared/utils/pagination.ts";
import { PRINT_JOB_STATUS } from "../print-jobs/print-jobs.model.ts";
import type { UserSortField } from "./users.dto.ts";
import type { NewUser, User } from "./users.model.ts";

export class UsersRepository {
  private readonly repository: Repository<User>;

  constructor(repository: Repository<User>) {
    this.repository = repository;
  }

  /** Oldest first unless `sort.sortBy` is set; `id` breaks ties. */
  async findAll(
    page: PageRequest,
    sort: SortRequest<UserSortField>,
  ): Promise<PageResult<User>> {
    const query = this.repository.createQueryBuilder("user");
    const direction = sort.order === "desc" ? "DESC" : "ASC";

    switch (sort.sortBy) {
      case undefined:
        query.orderBy("user.createdAt", "ASC").addOrderBy("user.id", "ASC");
        break;
      case "printersCount":
        // Counting in SQL lets the database sort and paginate. Soft-deleted printers don't count.
        query
          .addSelect(
            `(SELECT COUNT(*) FROM printers p WHERE p.owner_id = "user"."id" AND p.deleted_at IS NULL)`,
            "printers_count",
          )
          .orderBy("printers_count", direction)
          .addOrderBy("user.id", direction);
        break;
      case "username":
      case "email":
        // Case-insensitive, so "ana" and "Bruno" sort together.
        query
          .addSelect(`LOWER(user.${sort.sortBy})`, "sort_key")
          .orderBy("sort_key", direction)
          .addOrderBy("user.id", direction);
        break;
      default:
        query
          .orderBy(`user.${sort.sortBy}`, direction)
          .addOrderBy("user.id", direction);
    }

    const { skip, take } = toSkipTake(page);
    const [items, total] = await query.skip(skip).take(take).getManyAndCount();
    return { items, total };
  }

  countAll(): Promise<number> {
    return this.repository.count();
  }

  /**
   * Users with an available printer, a print being done (as its owner or client)
   * or a login since `loggedInSince`, each counted once. Reads the other tables so
   * the database does the union.
   */
  countActive(loggedInSince: Date): Promise<number> {
    return this.repository
      .createQueryBuilder("user")
      .where(
        `EXISTS (SELECT 1 FROM printers p WHERE p.owner_id = "user"."id" AND p.available AND p.deleted_at IS NULL)`,
      )
      .orWhere(
        `EXISTS (SELECT 1 FROM print_jobs j WHERE j.status = :printing AND "user"."id" IN (j.owner_id, j.client_id))`,
        { printing: PRINT_JOB_STATUS.PRINTING },
      )
      .orWhere(
        `EXISTS (SELECT 1 FROM logins l WHERE l.user_id = "user"."id" AND l.created_at >= :loggedInSince)`,
        { loggedInSince },
      )
      .getCount();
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
