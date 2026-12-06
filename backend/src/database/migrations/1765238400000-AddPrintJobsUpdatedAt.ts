import type { MigrationInterface, QueryRunner } from "typeorm";

/** Last update of a job: its creation or its latest status change. */
export class AddPrintJobsUpdatedAt1765238400000 implements MigrationInterface {
  name = "AddPrintJobsUpdatedAt1765238400000";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "print_jobs" ADD COLUMN "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `UPDATE "print_jobs" SET "updated_at" = COALESCE("done_at", "created_at")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_print_jobs_owner_id" ON "print_jobs" ("owner_id")`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "idx_print_jobs_owner_id"`);
    await queryRunner.query(
      `ALTER TABLE "print_jobs" DROP COLUMN "updated_at"`,
    );
  }
}
