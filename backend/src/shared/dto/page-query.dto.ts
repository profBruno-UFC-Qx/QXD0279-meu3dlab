import { PAGINATION } from "../constants/pagination.ts";
import { z } from "../docs/zod.ts";

/** `?page=&pageSize=` shared by every paginated list. Extend it for module-specific filters. */
export const PageQueryDto = z.object({
  page: z.coerce.number().int().min(1).default(PAGINATION.DEFAULT_PAGE),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(PAGINATION.MAX_PAGE_SIZE)
    .default(PAGINATION.DEFAULT_PAGE_SIZE),
});

export type PageQuery = z.infer<typeof PageQueryDto>;
