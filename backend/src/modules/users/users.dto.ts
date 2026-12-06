import { ROLES } from "../../shared/constants/roles.ts";
import { z } from "../../shared/docs/zod.ts";
import { PageQueryDto } from "../../shared/dto/page-query.dto.ts";
import { paginatedResponseDto } from "../../shared/dto/paginated-response.dto.ts";
import { SortOrderDto } from "../../shared/dto/sort-query.dto.ts";
import type { User } from "./users.model.ts";
import type { UserWithPrinterCount } from "./users.service.ts";

export const UserResponseDto = z
  .object({
    id: z.uuid(),
    username: z.string(),
    email: z.email(),
    phone: z.string(),
    role: z.enum(ROLES),
    createdAt: z.iso.datetime(),
  })
  .openapi("User");

export type UserResponse = z.infer<typeof UserResponseDto>;

export const USER_SORT_FIELDS = [
  "username",
  "email",
  "role",
  "createdAt",
  "printersCount",
] as const;

export type UserSortField = (typeof USER_SORT_FIELDS)[number];

export const UserListQueryDto = PageQueryDto.extend({
  sortBy: z
    .enum(USER_SORT_FIELDS)
    .optional()
    .openapi({ description: "Omit for the default order (oldest first)" }),
  order: SortOrderDto,
});

export type UserListQuery = z.infer<typeof UserListQueryDto>;

export const UserParamsDto = z.object({
  id: z.uuidv4().openapi({ param: { name: "id", in: "path" } }),
});

export type UserParams = z.infer<typeof UserParamsDto>;

export const UserListItemResponseDto = UserResponseDto.extend({
  printersCount: z.number().int().min(0),
}).openapi("UserListItem");

export type UserListItemResponse = z.infer<typeof UserListItemResponseDto>;

export const PaginatedUsersResponseDto = paginatedResponseDto(
  UserListItemResponseDto,
  "PaginatedUsers",
);

/** Strips `passwordHash` and serializes dates. */
export function toUserResponse(user: User): UserResponse {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}

export function toUserListItemResponse(
  item: UserWithPrinterCount,
): UserListItemResponse {
  return {
    ...toUserResponse(item.user),
    printersCount: item.printersCount,
  };
}
