import { EntitySchema, type ValueTransformer } from 'typeorm'
import type { User } from '../users/users.model.ts'

export type Printer = {
  id: number
  ownerId: number
  owner: User
  name: string
  model: string
  description: string
  /** Price per hour of use. */
  price: number
  photoUrl: string | null
  available: boolean
  createdAt: Date
}

/** Fields needed to insert a printer; the database fills `id` and `createdAt`. */
export type NewPrinter = Pick<
  Printer,
  'ownerId' | 'name' | 'model' | 'description' | 'price' | 'photoUrl' | 'available'
>

/** pg returns `numeric` columns as strings; expose them as numbers. */
const numericTransformer: ValueTransformer = {
  to: (value: number): number => value,
  from: (value: string): number => Number(value),
}

export const PrinterSchema = new EntitySchema<Printer>({
  name: 'Printer',
  tableName: 'printers',
  columns: {
    id: { type: Number, primary: true, generated: 'increment' },
    ownerId: { type: Number, name: 'owner_id' },
    name: { type: 'varchar', length: 100 },
    model: { type: 'varchar', length: 100 },
    description: { type: 'text' },
    price: { type: 'numeric', precision: 10, scale: 2, transformer: numericTransformer },
    photoUrl: { type: 'varchar', length: 500, name: 'photo_url', nullable: true },
    available: { type: Boolean, default: true },
    createdAt: { type: 'timestamptz', name: 'created_at', createDate: true },
  },
  relations: {
    owner: {
      type: 'many-to-one',
      target: 'User',
      joinColumn: { name: 'owner_id' },
      onDelete: 'CASCADE',
    },
  },
})
