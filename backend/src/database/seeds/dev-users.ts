import type { UsersRepository } from "../../modules/users/users.repository.ts";
import { ROLE, type Role } from "../../shared/constants/roles.ts";
import type { PasswordHasher } from "../../shared/utils/password.ts";

export type DevUser = {
  username: string;
  email: string;
  phone: string;
  password: string;
  role: Role;
};

/**
 * Development-only accounts. `npm run seed` refuses to create them in production,
 * and `AuthService` rejects their login when NODE_ENV=production.
 */
export const DEV_USERS: readonly DevUser[] = [
  {
    username: "user",
    email: "user@meu3dlab.test",
    phone: "85900000001",
    password: "user",
    role: ROLE.USER,
  },
  {
    username: "admin",
    email: "admin@meu3dlab.test",
    phone: "85900000002",
    password: "admin",
    role: ROLE.ADMIN,
  },
];

export const DEV_USER_EMAILS: readonly string[] = DEV_USERS.map(
  (user: DevUser): string => user.email,
);

/** Creates the missing dev users. Safe to re-run. Returns how many users were created. */
export async function seedDevUsers(
  usersRepository: UsersRepository,
  passwordHasher: PasswordHasher,
): Promise<number> {
  let created = 0;

  for (const devUser of DEV_USERS) {
    const exists =
      (await usersRepository.existsByEmail(devUser.email)) ||
      (await usersRepository.existsByUsername(devUser.username));
    if (exists) continue;

    await usersRepository.create({
      username: devUser.username,
      email: devUser.email,
      phone: devUser.phone,
      passwordHash: await passwordHasher.hash(devUser.password),
      role: devUser.role,
    });
    created++;
  }

  return created;
}
