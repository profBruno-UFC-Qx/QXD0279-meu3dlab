import { z } from "../docs/zod.ts";

export type PaginatedResponseSchema<T extends z.ZodType> = z.ZodObject<{
  data: z.ZodArray<T>;
  page: z.ZodNumber;
  pageSize: z.ZodNumber;
  total: z.ZodNumber;
}>;

/** `{ data, page, pageSize, total }` for any item schema. `name` is the OpenAPI component name. */
export function paginatedResponseDto<T extends z.ZodType>(
  item: T,
  name: string,
): PaginatedResponseSchema<T> {
  return z
    .object({
      data: z.array(item),
      page: z.number().int(),
      pageSize: z.number().int(),
      total: z.number().int(),
    })
    .openapi(name);
}
