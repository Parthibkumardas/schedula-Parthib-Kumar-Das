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

@Entity({ name: 'doctor_profiles' })
export class DoctorProfile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', unique: true })
  userId: string;

  @OneToOne(() => User, (user) => user.doctorProfile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'full_name', length: 100 })
  fullName: string;

  @Column({ length: 100 })
  specialization: string;

  @Column({ name: 'experience_years', type: 'int' })
  experienceYears: number;

  @Column({ length: 150 })
  qualification: string;

  @Column({
    name: 'consultation_fee',
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  consultationFee: number;

  // e.g. [{ "day": "Monday", "startTime": "10:00", "endTime": "13:00" }, ...]
  @Column({ type: 'jsonb', nullable: true })
  availability: Record<string, unknown>[];

  @Column({ name: 'profile_details', type: 'text', nullable: true })
  profileDetails: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
