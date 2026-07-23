import { IsEnum, IsString, Matches } from 'class-validator';
import { DayOfWeek } from '../day-of-week.enum';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export class CreateRecurringAvailabilityDto {
  @IsEnum(DayOfWeek, {
    message:
      'dayOfWeek must be one of MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY',
  })
  dayOfWeek: DayOfWeek;

  @IsString()
  @Matches(TIME_PATTERN, {
    message: 'startTime must be in 24-hour "HH:mm" format, e.g. "10:00"',
  })
  startTime: string;

  @IsString()
  @Matches(TIME_PATTERN, {
    message: 'endTime must be in 24-hour "HH:mm" format, e.g. "13:00"',
  })
  endTime: string;
}
