import { z } from "../docs/zod.ts";

export const SORT_ORDERS = ["asc", "desc"] as const;

/** `?order=` shared by sortable lists. Each list adds its own `sortBy` enum. */
export const SortOrderDto = z
  .enum(SORT_ORDERS)
  .default("asc")
  .openapi({ description: "Used only with `sortBy`" });
