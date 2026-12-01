/** Paginated list returned by the API. Same shape as the frontend `Paginated<T>`. */
export type Paginated<T> = {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
};

/** Page requested by a client, already validated. */
export type PageRequest = {
  page: number;
  pageSize: number;
};

/** What a repository returns for a paginated query. */
export type PageResult<T> = {
  items: T[];
  total: number;
};
