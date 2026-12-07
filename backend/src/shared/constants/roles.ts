export const ROLES = ["user", "admin"] as const;

export type Role = (typeof ROLES)[number];

export const ROLE = {
  USER: "user",
  ADMIN: "admin",
} as const satisfies Record<string, Role>;
