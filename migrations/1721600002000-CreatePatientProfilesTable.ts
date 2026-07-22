import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePatientProfilesTable1721600002000
  implements MigrationInterface
{
  name = 'CreatePatientProfilesTable1721600002000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "patient_profiles" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "full_name" character varying(100) NOT NULL,
        "age" integer NOT NULL,
        "gender" character varying(20) NOT NULL,
        "contact_details" character varying(100) NOT NULL,
        "health_info" jsonb,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_patient_profiles_user_id" UNIQUE ("user_id"),
        CONSTRAINT "PK_patient_profiles_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_patient_profiles_user" FOREIGN KEY ("user_id")
          REFERENCES "users" ("id") ON DELETE CASCADE
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "patient_profiles";`);
  }
}
