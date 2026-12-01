import { ROLES } from "../../shared/constants/roles.ts";
import { z } from "../../shared/docs/zod.ts";
import { paginatedResponseDto } from "../../shared/dto/paginated-response.dto.ts";
import type { User } from "./users.model.ts";

export const UserResponseDto = z
  .object({
    id: z.uuid(),
    username: z.string(),
    email: z.email(),
    role: z.enum(ROLES),
    createdAt: z.iso.datetime(),
  })
  .openapi("User");

export type UserResponse = z.infer<typeof UserResponseDto>;

export const UserParamsDto = z.object({
  id: z.uuidv4().openapi({ param: { name: "id", in: "path" } }),
});

export type UserParams = z.infer<typeof UserParamsDto>;

export const PaginatedUsersResponseDto = paginatedResponseDto(
  UserResponseDto,
  "PaginatedUsers",
);

/** Strips `passwordHash` and serializes dates. */
export function toUserResponse(user: User): UserResponse {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}
