import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { SchedulingType } from '../scheduling-type.enum';

@Entity({ name: 'schedule_configs' })
export class ScheduleConfig {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'doctor_id', unique: true })
  doctorId: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'doctor_id' })
  doctor: User;

  @Column({
    name: 'scheduling_type',
    type: 'simple-enum',
    enum: SchedulingType,
  })
  schedulingType: SchedulingType;

  // STREAM only
  @Column({ name: 'slot_duration_minutes', type: 'int', nullable: true })
  slotDurationMinutes: number | null;

  // STREAM only, defaults to 0 (no gap) when not provided
  @Column({ name: 'buffer_minutes', type: 'int', nullable: true, default: 0 })
  bufferMinutes: number | null;

  // WAVE only
  @Column({ name: 'max_capacity', type: 'int', nullable: true })
  maxCapacity: number | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
