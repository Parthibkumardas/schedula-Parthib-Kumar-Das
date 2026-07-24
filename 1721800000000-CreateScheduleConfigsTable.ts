import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateScheduleConfigsTable1721800000000
  implements MigrationInterface
{
  name = 'CreateScheduleConfigsTable1721800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "schedule_configs" (
        "id" varchar PRIMARY KEY NOT NULL,
        "doctor_id" varchar NOT NULL,
        "scheduling_type" varchar CHECK("scheduling_type" IN ('STREAM','WAVE')) NOT NULL,
        "slot_duration_minutes" integer,
        "buffer_minutes" integer DEFAULT 0,
        "max_capacity" integer,
        "created_at" datetime NOT NULL DEFAULT (datetime('now')),
        "updated_at" datetime NOT NULL DEFAULT (datetime('now')),
        CONSTRAINT "UQ_schedule_configs_doctor_id" UNIQUE ("doctor_id"),
        CONSTRAINT "FK_schedule_configs_doctor" FOREIGN KEY ("doctor_id")
          REFERENCES "users" ("id") ON DELETE CASCADE
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "schedule_configs";`);
  }
}
