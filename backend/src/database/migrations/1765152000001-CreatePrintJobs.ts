import type { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePrintJobs1765152000001 implements MigrationInterface {
  name = "CreatePrintJobs1765152000001";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "print_jobs" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "printer_id" UUID NOT NULL REFERENCES "printers" ("id") ON DELETE CASCADE,
        "owner_id" UUID NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
        "client_id" UUID NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
        "description" TEXT NOT NULL,
        "status" VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK ("status" IN (
          'pending', 'accepted', 'printing', 'done', 'rejected',
          'canceled_by_owner', 'canceled_by_client'
        )),
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "done_at" TIMESTAMPTZ,
        CHECK (("status" = 'done') = ("done_at" IS NOT NULL))
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "idx_print_jobs_client_id_created_at" ON "print_jobs" ("client_id", "created_at")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_print_jobs_printer_id_created_at" ON "print_jobs" ("printer_id", "created_at")`,
    );
    // A printer prints one job at a time.
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_print_jobs_printing_printer_id" ON "print_jobs" ("printer_id") WHERE "status" = 'printing'`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "print_jobs"`);
  }
}
