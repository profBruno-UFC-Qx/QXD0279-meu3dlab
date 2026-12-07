import { EntitySchema, type ValueTransformer } from "typeorm";
import type { User } from "../users/users.model.ts";

export type Printer = {
  id: string;
  ownerId: string;
  owner: User;
  name: string;
  model: string;
  description: string | null;
  /** Price per hour of use. */
  price: number;
  photoUrl: string | null;
  available: boolean;
  createdAt: Date;
  /** Set when the owner deletes the printer (soft delete); TypeORM hides these rows. */
  deletedAt: Date | null;
};

/** Fields needed to insert a printer; the database fills `id` and `createdAt`. */
export type NewPrinter = Pick<
  Printer,
  | "ownerId"
  | "name"
  | "model"
  | "description"
  | "price"
  | "photoUrl"
  | "available"
>;

/** pg returns `numeric` columns as strings; expose them as numbers. */
const numericTransformer: ValueTransformer = {
  to: (value: number): number => value,
  from: (value: string): number => Number(value),
};

export const PrinterSchema = new EntitySchema<Printer>({
  name: "Printer",
  tableName: "printers",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    ownerId: { type: "uuid", name: "owner_id" },
    name: { type: "varchar", length: 100 },
    model: { type: "varchar", length: 100 },
    description: { type: "text", nullable: true },
    price: {
      type: "numeric",
      precision: 10,
      scale: 2,
      transformer: numericTransformer,
    },
    photoUrl: {
      type: "varchar",
      length: 500,
      name: "photo_url",
      nullable: true,
    },
    available: { type: Boolean, default: true },
    createdAt: { type: "timestamptz", name: "created_at", createDate: true },
    deletedAt: {
      type: "timestamptz",
      name: "deleted_at",
      deleteDate: true,
      nullable: true,
    },
  },
  relations: {
    owner: {
      type: "many-to-one",
      target: "User",
      joinColumn: { name: "owner_id" },
      onDelete: "CASCADE",
    },
  },
});
