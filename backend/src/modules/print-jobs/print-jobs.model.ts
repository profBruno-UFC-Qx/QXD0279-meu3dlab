import { EntitySchema } from "typeorm";
import type { Printer } from "../printers/printers.model.ts";
import type { User } from "../users/users.model.ts";

export const PRINT_JOB_STATUS = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  PRINTING: "printing",
  DONE: "done",
  REJECTED: "rejected",
  CANCELED_BY_OWNER: "canceled_by_owner",
  CANCELED_BY_CLIENT: "canceled_by_client",
} as const;

export type PrintJobStatus =
  (typeof PRINT_JOB_STATUS)[keyof typeof PRINT_JOB_STATUS];

/** Jobs that still need something from the owner or the client. */
export const OPEN_PRINT_JOB_STATUSES: readonly PrintJobStatus[] = [
  PRINT_JOB_STATUS.PENDING,
  PRINT_JOB_STATUS.ACCEPTED,
  PRINT_JOB_STATUS.PRINTING,
];

export type PrintJob = {
  id: string;
  printerId: string;
  /** May be soft-deleted: finished jobs keep showing their printer. */
  printer: Printer;
  /** Owner of the printer. */
  ownerId: string;
  owner: User;
  /** User who requested the job. */
  clientId: string;
  client: User;
  description: string;
  status: PrintJobStatus;
  createdAt: Date;
  /** Creation or latest status change. */
  updatedAt: Date;
  /** When the owner marked the job as done; `null` in every other status. */
  doneAt: Date | null;
};

/** Fields needed to insert a job; it starts as `pending`. */
export type NewPrintJob = Pick<
  PrintJob,
  "printerId" | "ownerId" | "clientId" | "description"
>;

export const PrintJobSchema = new EntitySchema<PrintJob>({
  name: "PrintJob",
  tableName: "print_jobs",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    printerId: { type: "uuid", name: "printer_id" },
    ownerId: { type: "uuid", name: "owner_id" },
    clientId: { type: "uuid", name: "client_id" },
    description: { type: "text" },
    status: { type: "varchar", length: 20, default: PRINT_JOB_STATUS.PENDING },
    createdAt: { type: "timestamptz", name: "created_at", createDate: true },
    updatedAt: { type: "timestamptz", name: "updated_at", updateDate: true },
    doneAt: { type: "timestamptz", name: "done_at", nullable: true },
  },
  relations: {
    printer: {
      type: "many-to-one",
      target: "Printer",
      joinColumn: { name: "printer_id" },
      onDelete: "CASCADE",
    },
    owner: {
      type: "many-to-one",
      target: "User",
      joinColumn: { name: "owner_id" },
      onDelete: "CASCADE",
    },
    client: {
      type: "many-to-one",
      target: "User",
      joinColumn: { name: "client_id" },
      onDelete: "CASCADE",
    },
  },
});
