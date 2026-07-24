import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleConfigController } from './schedule-config.controller';
import { ScheduleConfigService } from './schedule-config.service';
import { ScheduleController } from './schedule.controller';
import { ScheduleService } from './schedule.service';
import { ScheduleConfig } from './entities/schedule-config.entity';
import { Appointment } from './entities/appointment.entity';
import { DoctorModule } from '../doctor/doctor.module';
import { AvailabilityModule } from '../doctor/availability/availability.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ScheduleConfig, Appointment]),
    DoctorModule,
    AvailabilityModule,
  ],
  controllers: [ScheduleConfigController, ScheduleController],
  providers: [ScheduleConfigService, ScheduleService],
})
export class ScheduleModule {}
