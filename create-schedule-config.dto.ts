import { IsEnum, IsInt, IsOptional, Min, ValidateIf } from 'class-validator';
import { SchedulingType } from '../scheduling-type.enum';

export class CreateScheduleConfigDto {
  @IsEnum(SchedulingType, {
    message: 'schedulingType must be either STREAM or WAVE',
  })
  schedulingType: SchedulingType;

  // Required when schedulingType is STREAM (checked in the service, since
  // "required if type X" can't be fully expressed as a single decorator).
  @ValidateIf((o) => o.slotDurationMinutes !== undefined)
  @IsInt()
  @Min(1, { message: 'slotDurationMinutes must be a positive whole number' })
  slotDurationMinutes?: number;

  // Optional even for STREAM; defaults to 0 in the service if omitted.
  @IsOptional()
  @IsInt()
  @Min(0, { message: 'bufferMinutes must be 0 or more' })
  bufferMinutes?: number;

  // Required when schedulingType is WAVE.
  @ValidateIf((o) => o.maxCapacity !== undefined)
  @IsInt()
  @Min(1, { message: 'maxCapacity must be a positive whole number' })
  maxCapacity?: number;
}
