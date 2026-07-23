import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { Role } from '../../auth/enums/role.enum';
import { AvailabilityService } from './availability.service';
import { CreateRecurringAvailabilityDto } from './dto/create-recurring-availability.dto';
import { UpdateRecurringAvailabilityDto } from './dto/update-recurring-availability.dto';
import { CreateOverrideAvailabilityDto } from './dto/create-override-availability.dto';

@Controller('doctor/availability')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.DOCTOR)
export class AvailabilityController {
  constructor(private availabilityService: AvailabilityService) {}

  // ---------- Recurring weekly availability ----------

  @Post()
  @HttpCode(HttpStatus.CREATED)
  createRecurring(
    @CurrentUser() user: { id: string },
    @Body() dto: CreateRecurringAvailabilityDto,
  ) {
    return this.availabilityService.createRecurring(user.id, dto);
  }

  @Get()
  getRecurring(@CurrentUser() user: { id: string }) {
    return this.availabilityService.getRecurring(user.id);
  }

  @Patch(':id')
  updateRecurring(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: UpdateRecurringAvailabilityDto,
  ) {
    return this.availabilityService.updateRecurring(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  deleteRecurring(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
  ) {
    return this.availabilityService
      .deleteRecurring(user.id, id)
      .then(() => ({ message: 'Recurring availability slot deleted.' }));
  }

  // ---------- Custom date overrides ----------

  @Post('override')
  @HttpCode(HttpStatus.CREATED)
  createOverride(
    @CurrentUser() user: { id: string },
    @Body() dto: CreateOverrideAvailabilityDto,
  ) {
    return this.availabilityService.createOverride(user.id, dto);
  }

  @Get('date')
  getAvailabilityForDate(
    @CurrentUser() user: { id: string },
    @Query('date') date: string,
  ) {
    return this.availabilityService.getAvailabilityForDate(user.id, date);
  }
}
