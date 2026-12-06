import type { Repository } from "typeorm";
import type { Login } from "./logins.model.ts";

export class LoginsRepository {
  private readonly repository: Repository<Login>;

  constructor(repository: Repository<Login>) {
    this.repository = repository;
  }

  async create(userId: string): Promise<void> {
    await this.repository.insert({ userId });
  }
}
