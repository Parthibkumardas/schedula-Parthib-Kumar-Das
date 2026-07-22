import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateDoctorProfilesTable1721600001000
  implements MigrationInterface
{
  name = 'CreateDoctorProfilesTable1721600001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "doctor_profiles" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "full_name" character varying(100) NOT NULL,
        "specialization" character varying(100) NOT NULL,
        "experience_years" integer NOT NULL,
        "qualification" character varying(150) NOT NULL,
        "consultation_fee" numeric(10,2) NOT NULL,
        "availability" jsonb,
        "profile_details" text,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_doctor_profiles_user_id" UNIQUE ("user_id"),
        CONSTRAINT "PK_doctor_profiles_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_doctor_profiles_user" FOREIGN KEY ("user_id")
          REFERENCES "users" ("id") ON DELETE CASCADE
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "doctor_profiles";`);
  }
}
