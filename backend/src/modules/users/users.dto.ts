import { PAGINATION } from '../../shared/constants/pagination.ts'
import { ROLES } from '../../shared/constants/roles.ts'
import { z } from '../../shared/docs/zod.ts'
import type { User } from './users.model.ts'

export const UserResponseDto = z
  .object({
    id: z.number().int(),
    username: z.string(),
    email: z.email(),
    role: z.enum(ROLES),
    createdAt: z.iso.datetime(),
  })
  .openapi('User')

export type UserResponse = z.infer<typeof UserResponseDto>

export const UserParamsDto = z.object({
  id: z.coerce.number().int().positive().openapi({ param: { name: 'id', in: 'path' } }),
})

export type UserParams = z.infer<typeof UserParamsDto>

export const PageQueryDto = z.object({
  page: z.coerce.number().int().min(1).default(PAGINATION.DEFAULT_PAGE),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(PAGINATION.MAX_PAGE_SIZE)
    .default(PAGINATION.DEFAULT_PAGE_SIZE),
})

export type PageQuery = z.infer<typeof PageQueryDto>

export const PaginatedUsersResponseDto = z
  .object({
    data: z.array(UserResponseDto),
    page: z.number().int(),
    pageSize: z.number().int(),
    total: z.number().int(),
  })
  .openapi('PaginatedUsers')

/** Strips `passwordHash` and serializes dates. */
export function toUserResponse(user: User): UserResponse {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  }
}
