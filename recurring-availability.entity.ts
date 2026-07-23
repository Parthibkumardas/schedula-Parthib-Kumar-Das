import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../../users/entities/user.entity';
import { DayOfWeek } from '../day-of-week.enum';

@Entity({ name: 'recurring_availabilities' })
export class RecurringAvailability {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'doctor_id' })
  doctorId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'doctor_id' })
  doctor: User;

  @Column({ name: 'day_of_week', type: 'simple-enum', enum: DayOfWeek })
  dayOfWeek: DayOfWeek;

  // 24-hour "HH:mm", e.g. "10:00"
  @Column({ name: 'start_time', length: 5 })
  startTime: string;

  // 24-hour "HH:mm", e.g. "13:00"
  @Column({ name: 'end_time', length: 5 })
  endTime: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
