export type Role = "user" | "admin";

export type User = {
  id: string;
  username: string;
  email: string;
  /** Digits only, with area code. */
  phone: string;
  role: Role;
  createdAt: string;
};

/** Row of the admin user list (`GET /users`). */
export type UserListItem = User & { printersCount: number };

/** Overall numbers of the admin dashboard (`GET /admin/dashboard`). */
export type DashboardStats = {
  totalUsers: number;
  activeUsers: number;
  totalPrintJobs: number;
  printJobsByStatus: Record<PrintJobStatus, number>;
};

export type Printer = {
  id: string;
  owner: Pick<User, "id" | "username">;
  name: string;
  model: string;
  description: string | null;
  price: number;
  photoUrl: string | null;
  available: boolean;
  createdAt: string;
};

/** Body of `POST /printers` and `PUT /printers/:id`. */
export type PrinterInput = Pick<
  Printer,
  "name" | "model" | "description" | "price" | "photoUrl" | "available"
>;

export const PRINTER_SORTS = ["newest", "price_asc", "price_desc"] as const;

export type PrinterSort = (typeof PRINTER_SORTS)[number];

/** Query of `GET /printers`; omitted fields use the backend defaults. */
export type PrinterQuery = {
  page?: number;
  q?: string;
  available?: boolean;
  sort?: PrinterSort;
};

export const PRINT_JOB_STATUSES = [
  "pending",
  "accepted",
  "printing",
  "done",
  "rejected",
  "canceled_by_owner",
  "canceled_by_client",
] as const;

export type PrintJobStatus = (typeof PRINT_JOB_STATUSES)[number];

export type PrintJob = {
  id: string;
  printer: Pick<Printer, "id" | "name" | "model">;
  owner: Pick<User, "id" | "username">;
  client: Pick<User, "id" | "username">;
  description: string;
  status: PrintJobStatus;
  /** Both phones are shared only while accepted, printing or done. */
  ownerPhone: string | null;
  clientPhone: string | null;
  createdAt: string;
  /** Creation or latest status change. */
  updatedAt: string;
  /** When the owner marked the job as done. */
  doneAt: string | null;
};

export type SortOrder = "asc" | "desc";

/** Page and column sort of a server-sorted list. No `sortBy` means the default order. */
export type ListQuery<F extends string> = {
  page?: number;
  sortBy?: F;
  order?: SortOrder;
};

/** Sortable columns of `GET /users` (admin). */
export const USER_SORT_FIELDS = [
  "username",
  "email",
  "role",
  "createdAt",
  "printersCount",
] as const;

export type UserSortField = (typeof USER_SORT_FIELDS)[number];

/** Sortable columns of `GET /me/received-jobs`. */
export const RECEIVED_JOB_SORT_FIELDS = [
  "printer",
  "client",
  "status",
  "createdAt",
  "updatedAt",
] as const;

export type ReceivedJobSortField = (typeof RECEIVED_JOB_SORT_FIELDS)[number];

/** Sortable columns of `GET /me/printers`. */
export const MY_PRINTER_SORT_FIELDS = ["name", "price", "available"] as const;

export type MyPrinterSortField = (typeof MY_PRINTER_SORT_FIELDS)[number];

export type Paginated<T> = {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type RegisterInput = {
  username: string;
  email: string;
  phone: string;
  password: string;
};

export const AlertType = {
  Danger: "negative",
  Warning: "warning",
  Success: "positive",
} as const;

export type AlertType = (typeof AlertType)[keyof typeof AlertType];
