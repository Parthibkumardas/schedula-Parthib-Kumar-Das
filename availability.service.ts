import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecurringAvailability } from './entities/recurring-availability.entity';
import { CustomAvailability } from './entities/custom-availability.entity';
import { CreateRecurringAvailabilityDto } from './dto/create-recurring-availability.dto';
import { UpdateRecurringAvailabilityDto } from './dto/update-recurring-availability.dto';
import { CreateOverrideAvailabilityDto } from './dto/create-override-availability.dto';
import { DoctorService } from '../doctor.service';
import { dateToDayOfWeek } from './day-of-week.enum';
import {
  assertValidTimeRange,
  parseAndValidateDate,
  rangesOverlap,
} from './utils/time.util';

@Injectable()
export class AvailabilityService {
  constructor(
    @InjectRepository(RecurringAvailability)
    private recurringRepository: Repository<RecurringAvailability>,
    @InjectRepository(CustomAvailability)
    private customRepository: Repository<CustomAvailability>,
    private doctorService: DoctorService,
  ) {}

  /**
   * Confirms the doctor completed onboarding before letting them manage
   * availability. Reuses the 404 from Day 3's DoctorService.getProfile.
   */
  private async assertDoctorProfileExists(doctorId: string): Promise<void> {
    await this.doctorService.getProfile(doctorId); // throws 404 if missing
  }

  // ---------- Recurring availability ----------

  async createRecurring(
    doctorId: string,
    dto: CreateRecurringAvailabilityDto,
  ): Promise<RecurringAvailability> {
    await this.assertDoctorProfileExists(doctorId);
    assertValidTimeRange(dto.startTime, dto.endTime);

    const existingForDay = await this.recurringRepository.find({
      where: { doctorId, dayOfWeek: dto.dayOfWeek },
    });

    for (const slot of existingForDay) {
      if (slot.startTime === dto.startTime && slot.endTime === dto.endTime) {
        throw new ConflictException(
          `Duplicate slot: ${dto.dayOfWeek} ${dto.startTime}-${dto.endTime} already exists.`,
        );
      }
      if (
        rangesOverlap(
          dto.startTime,
          dto.endTime,
          slot.startTime,
          slot.endTime,
        )
      ) {
        throw new ConflictException(
          `Slot overlaps with existing availability on ${dto.dayOfWeek} (${slot.startTime}-${slot.endTime}).`,
        );
      }
    }

    const slot = this.recurringRepository.create({ ...dto, doctorId });
    return this.recurringRepository.save(slot);
  }

  async getRecurring(doctorId: string): Promise<RecurringAvailability[]> {
    await this.assertDoctorProfileExists(doctorId);
    return this.recurringRepository.find({
      where: { doctorId },
      order: { dayOfWeek: 'ASC', startTime: 'ASC' },
    });
  }

  async updateRecurring(
    doctorId: string,
    id: string,
    dto: UpdateRecurringAvailabilityDto,
  ): Promise<RecurringAvailability> {
    await this.assertDoctorProfileExists(doctorId);

    const slot = await this.recurringRepository.findOne({
      where: { id, doctorId },
    });
    if (!slot) {
      throw new NotFoundException(
        'Recurring availability slot not found for this doctor.',
      );
    }

    const merged = {
      dayOfWeek: dto.dayOfWeek ?? slot.dayOfWeek,
      startTime: dto.startTime ?? slot.startTime,
      endTime: dto.endTime ?? slot.endTime,
    };
    assertValidTimeRange(merged.startTime, merged.endTime);

    const others = await this.recurringRepository.find({
      where: { doctorId, dayOfWeek: merged.dayOfWeek },
    });

    for (const other of others) {
      if (other.id === id) continue; // skip comparing against itself
      if (
        other.startTime === merged.startTime &&
        other.endTime === merged.endTime
      ) {
        throw new ConflictException(
          `Duplicate slot: ${merged.dayOfWeek} ${merged.startTime}-${merged.endTime} already exists.`,
        );
      }
      if (
        rangesOverlap(
          merged.startTime,
          merged.endTime,
          other.startTime,
          other.endTime,
        )
      ) {
        throw new ConflictException(
          `Slot overlaps with existing availability on ${merged.dayOfWeek} (${other.startTime}-${other.endTime}).`,
        );
      }
    }

    Object.assign(slot, merged);
    return this.recurringRepository.save(slot);
  }

  async deleteRecurring(doctorId: string, id: string): Promise<void> {
    await this.assertDoctorProfileExists(doctorId);
    const slot = await this.recurringRepository.findOne({
      where: { id, doctorId },
    });
    if (!slot) {
      throw new NotFoundException(
        'Recurring availability slot not found for this doctor.',
      );
    }
    await this.recurringRepository.remove(slot);
  }

  // ---------- Custom date overrides ----------

  async createOverride(
    doctorId: string,
    dto: CreateOverrideAvailabilityDto,
  ): Promise<CustomAvailability> {
    await this.assertDoctorProfileExists(doctorId);
    parseAndValidateDate(dto.date); // throws 400 if invalid/non-existent date
    assertValidTimeRange(dto.startTime, dto.endTime);

    const existingForDate = await this.customRepository.find({
      where: { doctorId, date: dto.date },
    });

    for (const slot of existingForDate) {
      if (slot.startTime === dto.startTime && slot.endTime === dto.endTime) {
        throw new ConflictException(
          `Duplicate override: ${dto.date} ${dto.startTime}-${dto.endTime} already exists.`,
        );
      }
      if (
        rangesOverlap(
          dto.startTime,
          dto.endTime,
          slot.startTime,
          slot.endTime,
        )
      ) {
        throw new ConflictException(
          `Override overlaps with an existing override on ${dto.date} (${slot.startTime}-${slot.endTime}).`,
        );
      }
    }

    const override = this.customRepository.create({ ...dto, doctorId });
    return this.customRepository.save(override);
  }

  /**
   * Returns the effective availability for a specific date:
   * - If any custom overrides exist for that date, they take full
   *   precedence and are returned instead of the recurring schedule.
   * - Otherwise, falls back to the recurring weekly slots for that
   *   date's day of week.
   * - If neither exists, returns an empty list (doctor is unavailable
   *   that day) rather than an error.
   */
  async getAvailabilityForDate(
    doctorId: string,
    dateStr: string,
  ): Promise<{
    date: string;
    source: 'override' | 'recurring' | 'none';
    slots: { startTime: string; endTime: string }[];
  }> {
    await this.assertDoctorProfileExists(doctorId);
    const date = parseAndValidateDate(dateStr); // throws 400 if invalid

    const overrides = await this.customRepository.find({
      where: { doctorId, date: dateStr },
      order: { startTime: 'ASC' },
    });

    if (overrides.length > 0) {
      return {
        date: dateStr,
        source: 'override',
        slots: overrides.map((o) => ({
          startTime: o.startTime,
          endTime: o.endTime,
        })),
      };
    }

    const dayOfWeek = dateToDayOfWeek(date);
    const recurring = await this.recurringRepository.find({
      where: { doctorId, dayOfWeek },
      order: { startTime: 'ASC' },
    });

    if (recurring.length > 0) {
      return {
        date: dateStr,
        source: 'recurring',
        slots: recurring.map((r) => ({
          startTime: r.startTime,
          endTime: r.endTime,
        })),
      };
    }

    // Unavailable day — not an error, just no slots.
    return { date: dateStr, source: 'none', slots: [] };
  }
}
