import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ScheduleConfig } from './entities/schedule-config.entity';
import { CreateScheduleConfigDto } from './dto/create-schedule-config.dto';
import { UpdateScheduleConfigDto } from './dto/update-schedule-config.dto';
import { SchedulingType } from './scheduling-type.enum';
import { DoctorService } from '../doctor/doctor.service';
import { assertNonNegativeInt, assertPositiveInt } from './utils/schedule.util';

@Injectable()
export class ScheduleConfigService {
  constructor(
    @InjectRepository(ScheduleConfig)
    private configRepository: Repository<ScheduleConfig>,
    private doctorService: DoctorService,
  ) {}

  /**
   * Ensures the merged config is internally consistent for its type.
   * Covers "invalid configurations" / "conflicting schedule" edge cases.
   */
  private assertValidConfig(config: {
    schedulingType: SchedulingType;
    slotDurationMinutes?: number | null;
    bufferMinutes?: number | null;
    maxCapacity?: number | null;
  }) {
    if (config.schedulingType === SchedulingType.STREAM) {
      if (config.slotDurationMinutes == null) {
        throw new BadRequestException(
          'slotDurationMinutes is required when schedulingType is STREAM.',
        );
      }
      assertPositiveInt(config.slotDurationMinutes, 'slotDurationMinutes');
      assertNonNegativeInt(config.bufferMinutes ?? 0, 'bufferMinutes');
    }

    if (config.schedulingType === SchedulingType.WAVE) {
      if (config.maxCapacity == null) {
        throw new BadRequestException(
          'maxCapacity is required when schedulingType is WAVE.',
        );
      }
      assertPositiveInt(config.maxCapacity, 'maxCapacity');
    }
  }

  async create(
    doctorId: string,
    dto: CreateScheduleConfigDto,
  ): Promise<ScheduleConfig> {
    await this.doctorService.getProfile(doctorId); // 404 if not onboarded

    const existing = await this.configRepository.findOne({
      where: { doctorId },
    });
    if (existing) {
      throw new ConflictException(
        'A schedule configuration already exists for this doctor. Use PATCH /doctor/schedule-config to update it.',
      );
    }

    this.assertValidConfig(dto);

    const config = this.configRepository.create({
      doctorId,
      schedulingType: dto.schedulingType,
      slotDurationMinutes: dto.slotDurationMinutes ?? null,
      bufferMinutes: dto.bufferMinutes ?? 0,
      maxCapacity: dto.maxCapacity ?? null,
    });
    return this.configRepository.save(config);
  }

  async getByDoctorId(doctorId: string): Promise<ScheduleConfig> {
    await this.doctorService.getProfile(doctorId);
    const config = await this.configRepository.findOne({
      where: { doctorId },
    });
    if (!config) {
      throw new NotFoundException(
        'No schedule configuration found for this doctor. Create one first via POST /doctor/schedule-config.',
      );
    }
    return config;
  }

  async update(
    doctorId: string,
    dto: UpdateScheduleConfigDto,
  ): Promise<ScheduleConfig> {
    const config = await this.getByDoctorId(doctorId); // 404 if missing

    const merged = {
      schedulingType: dto.schedulingType ?? config.schedulingType,
      slotDurationMinutes:
        dto.slotDurationMinutes !== undefined
          ? dto.slotDurationMinutes
          : config.slotDurationMinutes,
      bufferMinutes:
        dto.bufferMinutes !== undefined
          ? dto.bufferMinutes
          : config.bufferMinutes,
      maxCapacity:
        dto.maxCapacity !== undefined ? dto.maxCapacity : config.maxCapacity,
    };
    this.assertValidConfig(merged);

    Object.assign(config, merged);
    return this.configRepository.save(config);
  }
}
