import type { Role } from "../constants/roles.ts";

/** The authenticated user attached to `req.user` by the `authenticate` middleware. */
export type AuthUser = {
  id: string;
  role: Role;
};
