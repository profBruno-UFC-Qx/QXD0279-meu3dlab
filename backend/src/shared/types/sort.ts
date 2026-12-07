export type SortOrder = "asc" | "desc";

/** Column sort requested by a client, already validated. No `sortBy` means the list's default order. */
export type SortRequest<F extends string> = {
  sortBy?: F;
  order: SortOrder;
};
