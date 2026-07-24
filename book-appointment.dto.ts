import { IsString, Matches } from 'class-validator';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

// The patient books by echoing back the exact slot (STREAM) or window
// (WAVE) boundaries they saw in the GET /schedule/:doctorId response —
// this keeps the booking payload simple and guarantees the service can
// verify it's a real, currently-offered slot before creating it.
export class BookAppointmentDto {
  @IsString()
  @Matches(DATE_PATTERN, { message: 'date must be in "YYYY-MM-DD" format' })
  date: string;

  @IsString()
  @Matches(TIME_PATTERN, { message: 'startTime must be in "HH:mm" format' })
  startTime: string;

  @IsString()
  @Matches(TIME_PATTERN, { message: 'endTime must be in "HH:mm" format' })
  endTime: string;
}
