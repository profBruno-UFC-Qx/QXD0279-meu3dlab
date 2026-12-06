import { ROLE } from "../../shared/constants/roles.ts";
import {
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from "../../shared/errors/index.ts";
import type { JwtService } from "../../shared/utils/jwt.ts";
import type { PasswordHasher } from "../../shared/utils/password.ts";
import type { LoginsRepository } from "../logins/logins.repository.ts";
import type { User } from "../users/users.model.ts";
import type { UsersRepository } from "../users/users.repository.ts";
import type { LoginInput, RegisterInput } from "./auth.dto.ts";

export type AuthSession = {
  token: string;
  user: User;
};

export class AuthService {
  private readonly usersRepository: UsersRepository;
  private readonly loginsRepository: LoginsRepository;
  private readonly passwordHasher: PasswordHasher;
  private readonly jwtService: JwtService;
  /** Emails that may never log in (the dev users, in production). */
  private readonly blockedLoginEmails: readonly string[];

  constructor(
    usersRepository: UsersRepository,
    loginsRepository: LoginsRepository,
    passwordHasher: PasswordHasher,
    jwtService: JwtService,
    blockedLoginEmails: readonly string[],
  ) {
    this.usersRepository = usersRepository;
    this.loginsRepository = loginsRepository;
    this.passwordHasher = passwordHasher;
    this.jwtService = jwtService;
    this.blockedLoginEmails = blockedLoginEmails.map((email: string): string =>
      email.toLowerCase(),
    );
  }

  async register(input: RegisterInput): Promise<AuthSession> {
    if (await this.usersRepository.existsByEmail(input.email)) {
      throw new ConflictError("Email already in use");
    }
    if (await this.usersRepository.existsByUsername(input.username)) {
      throw new ConflictError("Username already in use");
    }

    const user = await this.usersRepository.create({
      username: input.username,
      email: input.email,
      phone: input.phone,
      passwordHash: await this.passwordHasher.hash(input.password),
      role: ROLE.USER,
    });

    return this.createSession(user);
  }

  async login(input: LoginInput): Promise<AuthSession> {
    // Same error as a wrong password, so it doesn't reveal that the account exists.
    if (this.blockedLoginEmails.includes(input.email.toLowerCase())) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const user = await this.findUserForLogin(input.email);
    const valid = await this.passwordHasher.compare(
      input.password,
      user.passwordHash,
    );

    if (!valid) {
      throw new UnauthorizedError("Invalid email or password");
    }

    return this.createSession(user);
  }

  me(userId: string): Promise<User> {
    return this.usersRepository.findById(userId);
  }

  /** Same error for unknown email and wrong password, so emails can't be enumerated. */
  private async findUserForLogin(email: string): Promise<User> {
    try {
      return await this.usersRepository.findByEmail(email);
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw new UnauthorizedError("Invalid email or password");
      }
      throw error;
    }
  }

  /** Signs the user in (login or register) and records it in the login history. */
  private async createSession(user: User): Promise<AuthSession> {
    await this.loginsRepository.create(user.id);
    return {
      token: this.jwtService.sign({ id: user.id, role: user.role }),
      user,
    };
  }
}
