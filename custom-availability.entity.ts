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

@Entity({ name: 'custom_availabilities' })
export class CustomAvailability {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'doctor_id' })
  doctorId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'doctor_id' })
  doctor: User;

  // "YYYY-MM-DD" — a specific calendar date this overrides recurring
  // availability for.
  @Column({ type: 'date' })
  date: string;

  // 24-hour "HH:mm", e.g. "14:00"
  @Column({ name: 'start_time', length: 5 })
  startTime: string;

  // 24-hour "HH:mm", e.g. "15:00"
  @Column({ name: 'end_time', length: 5 })
  endTime: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
