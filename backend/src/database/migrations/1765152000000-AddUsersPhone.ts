import type { MigrationInterface, QueryRunner } from "typeorm";

/** Required phone. Accounts created before it get all zeros; new rows must set it. */
export class AddUsersPhone1765152000000 implements MigrationInterface {
  name = "AddUsersPhone1765152000000";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN "phone" VARCHAR(11) NOT NULL DEFAULT '00000000000'`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "phone" DROP DEFAULT`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "phone"`);
  }
}
