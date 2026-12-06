import { EntitySchema } from "typeorm";
import type { Role } from "../../shared/constants/roles.ts";

export type User = {
  id: string;
  username: string;
  email: string;
  /** Digits only, with area code: 10 or 11 digits. */
  phone: string;
  passwordHash: string;
  role: Role;
  createdAt: Date;
};

/** Fields needed to insert a user; the database fills `id` and `createdAt`. */
export type NewUser = Pick<
  User,
  "username" | "email" | "phone" | "passwordHash" | "role"
>;

export const UserSchema = new EntitySchema<User>({
  name: "User",
  tableName: "users",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    username: { type: "varchar", length: 50, unique: true },
    email: { type: "varchar", length: 255, unique: true },
    phone: { type: "varchar", length: 11 },
    passwordHash: { type: "varchar", length: 255, name: "password_hash" },
    role: { type: "varchar", length: 20, default: "user" },
    createdAt: { type: "timestamptz", name: "created_at", createDate: true },
  },
});
