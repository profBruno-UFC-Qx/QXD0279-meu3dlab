import { EntitySchema } from "typeorm";

/** One successful login. A user's login count is the number of rows. */
export type Login = {
  id: string;
  userId: string;
  createdAt: Date;
};

export const LoginSchema = new EntitySchema<Login>({
  name: "Login",
  tableName: "logins",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    userId: { type: "uuid", name: "user_id" },
    createdAt: { type: "timestamptz", name: "created_at", createDate: true },
  },
});
