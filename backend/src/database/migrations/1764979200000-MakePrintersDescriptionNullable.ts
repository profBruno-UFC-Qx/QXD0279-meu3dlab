import type { MigrationInterface, QueryRunner } from "typeorm";

/** The description is optional: `NULL` means the owner didn't write one. */
export class MakePrintersDescriptionNullable1764979200000 implements MigrationInterface {
  name = "MakePrintersDescriptionNullable1764979200000";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "printers" ALTER COLUMN "description" DROP NOT NULL`,
    );
    await queryRunner.query(
      `UPDATE "printers" SET "description" = NULL WHERE "description" = ''`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "printers" SET "description" = '' WHERE "description" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "printers" ALTER COLUMN "description" SET NOT NULL`,
    );
  }
}
