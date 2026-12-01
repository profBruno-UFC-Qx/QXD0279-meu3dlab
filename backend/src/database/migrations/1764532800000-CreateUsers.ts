import type { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateUsers1764532800000 implements MigrationInterface {
  name = 'CreateUsers1764532800000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" SERIAL PRIMARY KEY,
        "username" VARCHAR(50) NOT NULL UNIQUE,
        "email" VARCHAR(255) NOT NULL UNIQUE,
        "password_hash" VARCHAR(255) NOT NULL,
        "role" VARCHAR(20) NOT NULL DEFAULT 'user' CHECK ("role" IN ('user', 'admin')),
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "users"`)
  }
}
