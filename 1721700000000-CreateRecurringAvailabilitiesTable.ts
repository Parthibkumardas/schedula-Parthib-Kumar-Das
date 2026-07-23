import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateRecurringAvailabilitiesTable1721700000000
  implements MigrationInterface
{
  name = 'CreateRecurringAvailabilitiesTable1721700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "recurring_availabilities" (
        "id" varchar PRIMARY KEY NOT NULL,
        "doctor_id" varchar NOT NULL,
        "day_of_week" varchar CHECK("day_of_week" IN
          ('MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY')
        ) NOT NULL,
        "start_time" varchar(5) NOT NULL,
        "end_time" varchar(5) NOT NULL,
        "created_at" datetime NOT NULL DEFAULT (datetime('now')),
        "updated_at" datetime NOT NULL DEFAULT (datetime('now')),
        CONSTRAINT "FK_recurring_availabilities_doctor" FOREIGN KEY ("doctor_id")
          REFERENCES "users" ("id") ON DELETE CASCADE
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "recurring_availabilities";`);
  }
}
