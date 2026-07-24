import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ScheduleConfig } from './entities/schedule-config.entity';
import { Appointment } from './entities/appointment.entity';
import { BookAppointmentDto } from './dto/book-appointment.dto';
import { SchedulingType } from './scheduling-type.enum';
import { DoctorService } from '../doctor/doctor.service';
import { AvailabilityService } from '../doctor/availability/availability.service';
import { generateStreamSlots, isPastDateTime } from './utils/schedule.util';

@Injectable()
export class ScheduleService {
  constructor(
    @InjectRepository(ScheduleConfig)
    private configRepository: Repository<ScheduleConfig>,
    @InjectRepository(Appointment)
    private appointmentRepository: Repository<Appointment>,
    private doctorService: DoctorService,
    private availabilityService: AvailabilityService,
  ) {}

  /**
   * Patient-facing view: returns either exact STREAM slots or grouped
   * WAVE windows (with live capacity) for a doctor on a given date.
   */
  async getAvailabilityForPatient(doctorId: string, dateStr: string) {
    await this.doctorService.getProfile(doctorId); // 404 "doctor not found"

    const config = await this.configRepository.findOne({
      where: { doctorId },
    });
    if (!config) {
      throw new NotFoundException(
        'This doctor has not configured a scheduling type yet.',
      );
    }

    // Reuses Day 4's availability logic (override > recurring > none).
    const availability = await this.availabilityService.getAvailabilityForDate(
      doctorId,
      dateStr,
    );

    if (config.schedulingType === SchedulingType.STREAM) {
      const slots = availability.slots.flatMap((window) =>
        generateStreamSlots(
          window.startTime,
          window.endTime,
          config.slotDurationMinutes!,
          config.bufferMinutes ?? 0,
        ),
      );

      const booked = await this.appointmentRepository.find({
        where: { doctorId, date: dateStr, schedulingType: SchedulingType.STREAM },
      });
      const bookedSet = new Set(booked.map((b) => `${b.startTime}-${b.endTime}`));

      return {
        date: dateStr,
        schedulingType: SchedulingType.STREAM,
        slots: slots.map((s) => ({
          startTime: s.startTime,
          endTime: s.endTime,
          isBooked: bookedSet.has(`${s.startTime}-${s.endTime}`),
        })),
      };
    }

    // WAVE
    const windows = await Promise.all(
      availability.slots.map(async (window) => {
        const bookedCount = await this.appointmentRepository.count({
          where: {
            doctorId,
            date: dateStr,
            schedulingType: SchedulingType.WAVE,
            startTime: window.startTime,
            endTime: window.endTime,
          },
        });
        return {
          startTime: window.startTime,
          endTime: window.endTime,
          capacity: config.maxCapacity,
          booked: bookedCount,
          available: Math.max((config.maxCapacity ?? 0) - bookedCount, 0),
        };
      }),
    );

    return {
      date: dateStr,
      schedulingType: SchedulingType.WAVE,
      windows,
    };
  }

  /**
   * Books an appointment for the currently-authenticated patient.
   */
  async book(doctorId: string, patientId: string, dto: BookAppointmentDto) {
    await this.doctorService.getProfile(doctorId); // 404 "doctor not found"

    const config = await this.configRepository.findOne({
      where: { doctorId },
    });
    if (!config) {
      throw new NotFoundException(
        'This doctor has not configured a scheduling type yet.',
      );
    }

    if (isPastDateTime(dto.date, dto.startTime)) {
      throw new BadRequestException('Cannot book a slot in the past.');
    }

    if (config.schedulingType === SchedulingType.STREAM) {
      return this.bookStream(doctorId, patientId, dto, config);
    }
    return this.bookWave(doctorId, patientId, dto, config);
  }

  private async bookStream(
    doctorId: string,
    patientId: string,
    dto: BookAppointmentDto,
    config: ScheduleConfig,
  ) {
    // Confirm the requested slot is actually one of today's generated slots.
    const availability = await this.availabilityService.getAvailabilityForDate(
      doctorId,
      dto.date,
    );
    const validSlots = availability.slots.flatMap((window) =>
      generateStreamSlots(
        window.startTime,
        window.endTime,
        config.slotDurationMinutes!,
        config.bufferMinutes ?? 0,
      ),
    );
    const isValidSlot = validSlots.some(
      (s) => s.startTime === dto.startTime && s.endTime === dto.endTime,
    );
    if (!isValidSlot) {
      throw new BadRequestException(
        'The requested slot is not a valid, currently-offered time for this doctor.',
      );
    }

    const existing = await this.appointmentRepository.findOne({
      where: {
        doctorId,
        date: dto.date,
        startTime: dto.startTime,
        endTime: dto.endTime,
        schedulingType: SchedulingType.STREAM,
      },
    });
    if (existing) {
      throw new ConflictException('This slot is already booked.');
    }

    const appointment = this.appointmentRepository.create({
      doctorId,
      patientId,
      date: dto.date,
      schedulingType: SchedulingType.STREAM,
      startTime: dto.startTime,
      endTime: dto.endTime,
      tokenNumber: null,
    });
    return this.appointmentRepository.save(appointment);
  }

  private async bookWave(
    doctorId: string,
    patientId: string,
    dto: BookAppointmentDto,
    config: ScheduleConfig,
  ) {
    // Confirm the requested window is actually one of today's availability
    // windows for this doctor.
    const availability = await this.availabilityService.getAvailabilityForDate(
      doctorId,
      dto.date,
    );
    const isValidWindow = availability.slots.some(
      (w) => w.startTime === dto.startTime && w.endTime === dto.endTime,
    );
    if (!isValidWindow) {
      throw new BadRequestException(
        'The requested window is not a valid, currently-offered time for this doctor.',
      );
    }

    const duplicate = await this.appointmentRepository.findOne({
      where: {
        doctorId,
        patientId,
        date: dto.date,
        startTime: dto.startTime,
        endTime: dto.endTime,
        schedulingType: SchedulingType.WAVE,
      },
    });
    if (duplicate) {
      throw new ConflictException(
        'You have already booked an appointment in this wave.',
      );
    }

    const bookedCount = await this.appointmentRepository.count({
      where: {
        doctorId,
        date: dto.date,
        startTime: dto.startTime,
        endTime: dto.endTime,
        schedulingType: SchedulingType.WAVE,
      },
    });
    if (bookedCount >= (config.maxCapacity ?? 0)) {
      throw new ConflictException(
        'This wave is full. Please choose a different time window.',
      );
    }

    const tokenNumber = bookedCount + 1;
    const appointment = this.appointmentRepository.create({
      doctorId,
      patientId,
      date: dto.date,
      schedulingType: SchedulingType.WAVE,
      startTime: dto.startTime,
      endTime: dto.endTime,
      tokenNumber,
    });
    return this.appointmentRepository.save(appointment);
  }
}
