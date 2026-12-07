import { randomUUID } from "node:crypto";
import type { Login } from "../modules/logins/logins.model.ts";
import type { LoginsRepository } from "../modules/logins/logins.repository.ts";

/** Test double with the same public methods as `LoginsRepository`, backed by an array. */
export class InMemoryLoginsRepository {
  readonly logins: Login[] = [];

  async create(userId: string): Promise<void> {
    this.logins.push({ id: randomUUID(), userId, createdAt: new Date() });
  }

  /** No interfaces yet, so the fake is handed to the container through a cast. */
  asLoginsRepository(): LoginsRepository {
    return this as unknown as LoginsRepository;
  }
}
