import type { MigrationInterface, QueryRunner } from "typeorm";

/** Soft delete: deleted printers keep their row (for future print jobs) but are hidden everywhere. */
export class AddPrintersDeletedAt1764806400000 implements MigrationInterface {
  name = "AddPrintersDeletedAt1764806400000";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "printers" ADD COLUMN "deleted_at" TIMESTAMPTZ NULL`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "printers" DROP COLUMN "deleted_at"`);
  }
}
