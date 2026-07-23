import 'dotenv/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { DoctorProfile } from '../doctor/entities/doctor-profile.entity';
import { PatientProfile } from '../patient/entities/patient-profile.entity';
import { RecurringAvailability } from '../doctor/availability/entities/recurring-availability.entity';
import { CustomAvailability } from '../doctor/availability/entities/custom-availability.entity';

// Using SQLite: a single local file, no separate database server needed.
// Swap `type: 'better-sqlite3'` for `type: 'postgres'` (+ host/port/
// username/password) later if/when a real Postgres instance becomes
// available — entities and migrations are written to work with both with
// minimal changes.

// Options used by the running Nest app (TypeOrmModule.forRoot). No
// `migrations` glob here on purpose: the app never needs to load migration
// files at runtime (it doesn't call runMigrations() on boot), and having
// TypeORM try to require() the raw .ts migration files while the app is
// running triggers a Node.js ESM/CommonJS loader conflict on newer Node
// versions (22.7+). Migrations are only ever run explicitly via the CLI
// (see cliDataSourceOptions below / `npm run migration:run`).
export const dataSourceOptions: DataSourceOptions = {
  type: 'better-sqlite3',
  database: process.env.DB_NAME || 'schedula.sqlite',
  entities: [
    User,
    DoctorProfile,
    PatientProfile,
    RecurringAvailability,
    CustomAvailability,
  ],
  // IMPORTANT: never let TypeORM auto-sync the schema in any environment.
  // All schema changes must go through migration files (see /migrations).
  synchronize: false,
  logging: process.env.NODE_ENV !== 'production',
};

// Used by the app module
export default dataSourceOptions;

// Separate options, used ONLY by the TypeORM CLI (migration:run/revert/
// generate). This is the one place `migrations` is declared, since the CLI
// process runs once and exits — it doesn't hit the same loader conflict
// the long-running Nest app does.
const cliDataSourceOptions: DataSourceOptions = {
  ...dataSourceOptions,
  migrations: ['migrations/*.ts'],
};

export const AppDataSource = new DataSource(cliDataSourceOptions);
