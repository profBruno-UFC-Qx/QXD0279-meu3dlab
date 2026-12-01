import type { PageRequest, Paginated } from "../../shared/types/paginated.ts";
import { toPaginated } from "../../shared/utils/pagination.ts";
import type { User } from "./users.model.ts";
import type { UsersRepository } from "./users.repository.ts";

export class UsersService {
  private readonly usersRepository: UsersRepository;

  constructor(usersRepository: UsersRepository) {
    this.usersRepository = usersRepository;
  }

  async list(page: PageRequest): Promise<Paginated<User>> {
    const { items, total } = await this.usersRepository.findAll(page);
    return toPaginated(items, total, page);
  }

  getById(id: string): Promise<User> {
    return this.usersRepository.findById(id);
  }
}
