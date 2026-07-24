import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { SchedulingType } from '../scheduling-type.enum';

@Entity({ name: 'appointments' })
export class Appointment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'doctor_id' })
  doctorId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'doctor_id' })
  doctor: User;

  @Column({ name: 'patient_id' })
  patientId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: User;

  // "YYYY-MM-DD"
  @Column({ type: 'date' })
  date: string;

  // Snapshot of the scheduling type at booking time, so historical
  // appointments remain interpretable even if the doctor later switches
  // strategy.
  @Column({
    name: 'scheduling_type',
    type: 'simple-enum',
    enum: SchedulingType,
  })
  schedulingType: SchedulingType;

  // STREAM: the exact slot. WAVE: the wave/window boundaries.
  @Column({ name: 'start_time', length: 5 })
  startTime: string;

  @Column({ name: 'end_time', length: 5 })
  endTime: string;

  // WAVE only — booking order within the window. Null for STREAM.
  @Column({ name: 'token_number', type: 'int', nullable: true })
  tokenNumber: number | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
