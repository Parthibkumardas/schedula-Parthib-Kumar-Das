import { IsString, Matches } from 'class-validator';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export class CreateOverrideAvailabilityDto {
  @IsString()
  @Matches(DATE_PATTERN, {
    message: 'date must be in "YYYY-MM-DD" format, e.g. "2026-06-15"',
  })
  date: string;

  @IsString()
  @Matches(TIME_PATTERN, {
    message: 'startTime must be in 24-hour "HH:mm" format, e.g. "14:00"',
  })
  startTime: string;

  @IsString()
  @Matches(TIME_PATTERN, {
    message: 'endTime must be in 24-hour "HH:mm" format, e.g. "15:00"',
  })
  endTime: string;
}
