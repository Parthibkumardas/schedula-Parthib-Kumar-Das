import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../auth/enums/role.enum';
import { ScheduleService } from './schedule.service';
import { BookAppointmentDto } from './dto/book-appointment.dto';

@Controller('schedule')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.PATIENT)
export class ScheduleController {
  constructor(private scheduleService: ScheduleService) {}

  @Get(':doctorId')
  getAvailability(
    @Param('doctorId') doctorId: string,
    @Query('date') date: string,
  ) {
    return this.scheduleService.getAvailabilityForPatient(doctorId, date);
  }

  @Post(':doctorId/book')
  @HttpCode(HttpStatus.CREATED)
  book(
    @Param('doctorId') doctorId: string,
    @CurrentUser() patient: { id: string },
    @Body() dto: BookAppointmentDto,
  ) {
    return this.scheduleService.book(doctorId, patient.id, dto);
  }
}
