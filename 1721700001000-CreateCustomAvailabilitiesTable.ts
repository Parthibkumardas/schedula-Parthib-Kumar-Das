import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCustomAvailabilitiesTable1721700001000
  implements MigrationInterface
{
  name = 'CreateCustomAvailabilitiesTable1721700001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "custom_availabilities" (
        "id" varchar PRIMARY KEY NOT NULL,
        "doctor_id" varchar NOT NULL,
        "date" date NOT NULL,
        "start_time" varchar(5) NOT NULL,
        "end_time" varchar(5) NOT NULL,
        "created_at" datetime NOT NULL DEFAULT (datetime('now')),
        "updated_at" datetime NOT NULL DEFAULT (datetime('now')),
        CONSTRAINT "FK_custom_availabilities_doctor" FOREIGN KEY ("doctor_id")
          REFERENCES "users" ("id") ON DELETE CASCADE
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "custom_availabilities";`);
  }
}
