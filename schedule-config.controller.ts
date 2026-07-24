import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../auth/enums/role.enum';
import { ScheduleConfigService } from './schedule-config.service';
import { CreateScheduleConfigDto } from './dto/create-schedule-config.dto';
import { UpdateScheduleConfigDto } from './dto/update-schedule-config.dto';

@Controller('doctor/schedule-config')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.DOCTOR)
export class ScheduleConfigController {
  constructor(private scheduleConfigService: ScheduleConfigService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @CurrentUser() user: { id: string },
    @Body() dto: CreateScheduleConfigDto,
  ) {
    return this.scheduleConfigService.create(user.id, dto);
  }

  @Get()
  get(@CurrentUser() user: { id: string }) {
    return this.scheduleConfigService.getByDoctorId(user.id);
  }

  @Patch()
  update(
    @CurrentUser() user: { id: string },
    @Body() dto: UpdateScheduleConfigDto,
  ) {
    return this.scheduleConfigService.update(user.id, dto);
  }
}
