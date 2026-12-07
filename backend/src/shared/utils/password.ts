import bcrypt from "bcryptjs";

export class PasswordHasher {
  private readonly rounds: number;

  constructor(rounds: number = 10) {
    this.rounds = rounds;
  }

  hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, this.rounds);
  }

  compare(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
