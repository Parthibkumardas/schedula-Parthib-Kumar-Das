import 'dotenv/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { DoctorProfile } from '../doctor/entities/doctor-profile.entity';
import { PatientProfile } from '../patient/entities/patient-profile.entity';

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'schedula',
  entities: [User, DoctorProfile, PatientProfile],
  migrations: ['migrations/*.ts'],
  // IMPORTANT: never let TypeORM auto-sync the schema in any environment.
  // All schema changes must go through migration files (see /migrations).
  synchronize: false,
  logging: process.env.NODE_ENV !== 'production',
};

// Used by the app module
export default dataSourceOptions;

// Used by the TypeORM CLI (npm run migration:*)
export const AppDataSource = new DataSource(dataSourceOptions);
