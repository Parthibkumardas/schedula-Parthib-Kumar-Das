import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsersTable1721600000000 implements MigrationInterface {
  name = 'CreateUsersTable1721600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
    `);

    await queryRunner.query(`
      CREATE TYPE "users_role_enum" AS ENUM ('DOCTOR', 'PATIENT');
    `);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying(100) NOT NULL,
        "mobile_number" character varying(15) NOT NULL,
        "password_hash" character varying NOT NULL,
        "role" "users_role_enum" NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_users_mobile_number" UNIQUE ("mobile_number"),
        CONSTRAINT "PK_users_id" PRIMARY KEY ("id")
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "users";`);
    await queryRunner.query(`DROP TYPE "users_role_enum";`);
  }
}
