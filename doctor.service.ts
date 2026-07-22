import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DoctorProfile } from './entities/doctor-profile.entity';
import { CreateDoctorProfileDto } from './dto/create-doctor-profile.dto';
import { UpdateDoctorProfileDto } from './dto/update-doctor-profile.dto';

@Injectable()
export class DoctorService {
  constructor(
    @InjectRepository(DoctorProfile)
    private doctorProfileRepository: Repository<DoctorProfile>,
  ) {}

  async createProfile(
    userId: string,
    dto: CreateDoctorProfileDto,
  ): Promise<DoctorProfile> {
    const existing = await this.doctorProfileRepository.findOne({
      where: { userId },
    });
    if (existing) {
      throw new ConflictException(
        'Doctor profile already exists for this user. Use PATCH /doctor/profile to update it.',
      );
    }

    const profile = this.doctorProfileRepository.create({
      ...dto,
      userId,
    });
    return this.doctorProfileRepository.save(profile);
  }

  async getProfile(userId: string): Promise<DoctorProfile> {
    const profile = await this.doctorProfileRepository.findOne({
      where: { userId },
    });
    if (!profile) {
      throw new NotFoundException(
        'Doctor profile not found. Please create one first via POST /doctor/profile.',
      );
    }
    return profile;
  }

  async updateProfile(
    userId: string,
    dto: UpdateDoctorProfileDto,
  ): Promise<DoctorProfile> {
    const profile = await this.getProfile(userId); // throws 404 if missing
    Object.assign(profile, dto);
    return this.doctorProfileRepository.save(profile);
  }
}
