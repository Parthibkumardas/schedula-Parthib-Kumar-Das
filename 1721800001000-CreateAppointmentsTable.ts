import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAppointmentsTable1721800001000
  implements MigrationInterface
{
  name = 'CreateAppointmentsTable1721800001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "appointments" (
        "id" varchar PRIMARY KEY NOT NULL,
        "doctor_id" varchar NOT NULL,
        "patient_id" varchar NOT NULL,
        "date" date NOT NULL,
        "scheduling_type" varchar CHECK("scheduling_type" IN ('STREAM','WAVE')) NOT NULL,
        "start_time" varchar(5) NOT NULL,
        "end_time" varchar(5) NOT NULL,
        "token_number" integer,
        "created_at" datetime NOT NULL DEFAULT (datetime('now')),
        CONSTRAINT "FK_appointments_doctor" FOREIGN KEY ("doctor_id")
          REFERENCES "users" ("id") ON DELETE CASCADE,
        CONSTRAINT "FK_appointments_patient" FOREIGN KEY ("patient_id")
          REFERENCES "users" ("id") ON DELETE CASCADE
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "appointments";`);
  }
}
