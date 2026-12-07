import type { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePrinters1764633600001 implements MigrationInterface {
  name = "CreatePrinters1764633600001";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "printers" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "owner_id" UUID NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
        "name" VARCHAR(100) NOT NULL,
        "model" VARCHAR(100) NOT NULL,
        "description" TEXT NOT NULL,
        "price" NUMERIC(10, 2) NOT NULL CHECK ("price" >= 0),
        "photo_url" VARCHAR(500),
        "available" BOOLEAN NOT NULL DEFAULT true,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "idx_printers_owner_id" ON "printers" ("owner_id")`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "printers"`);
  }
}
