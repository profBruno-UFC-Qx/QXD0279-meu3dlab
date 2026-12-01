import type { PageRequest, Paginated } from "../../shared/types/paginated.ts";
import { toPaginated } from "../../shared/utils/pagination.ts";
import type { PrintersService } from "../printers/printers.service.ts";
import type { User } from "./users.model.ts";
import type { UsersRepository } from "./users.repository.ts";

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

  async list(page: PageRequest): Promise<Paginated<UserWithPrinterCount>> {
    const { items, total } = await this.usersRepository.findAll(page);
    const counts = await this.printersService.countByOwners(
      items.map((user: User): string => user.id),
    );
    const withCounts = items.map((user: User): UserWithPrinterCount => ({
      user,
      printersCount: counts.get(user.id) ?? 0,
    }));
    return toPaginated(withCounts, total, page);
  }

  getById(id: string): Promise<User> {
    return this.usersRepository.findById(id);
  }
}
