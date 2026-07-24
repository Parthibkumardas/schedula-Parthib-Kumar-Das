import { BadRequestException } from '@nestjs/common';
import { parseTimeToMinutes } from '../../doctor/availability/utils/time.util';

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${pad(h)}:${pad(m)}`;
}

/**
 * Generates fixed-time slots within a window for STREAM scheduling.
 * Example: window 10:00-11:00, duration 15, buffer 5
 *   -> [10:00-10:15, 10:20-10:35, 10:40-10:55]
 * (11:00-11:15 is excluded because it would run past the window end.)
 */
export function generateStreamSlots(
  windowStart: string,
  windowEnd: string,
  slotDurationMinutes: number,
  bufferMinutes: number,
): { startTime: string; endTime: string }[] {
  const windowStartMin = parseTimeToMinutes(windowStart);
  const windowEndMin = parseTimeToMinutes(windowEnd);

  if (slotDurationMinutes > windowEndMin - windowStartMin) {
    // Window too short for even one slot — return no slots (not an error;
    // just nothing generated for this window).
    return [];
  }

  const slots: { startTime: string; endTime: string }[] = [];
  let cursor = windowStartMin;

  while (cursor + slotDurationMinutes <= windowEndMin) {
    const slotStart = cursor;
    const slotEnd = cursor + slotDurationMinutes;
    slots.push({
      startTime: minutesToTime(slotStart),
      endTime: minutesToTime(slotEnd),
    });
    cursor = slotEnd + bufferMinutes;
  }

  return slots;
}

/**
 * True if the given date + time (24-hour "HH:mm") is strictly in the past
 * relative to the server's current clock. Used to reject booking past slots.
 */
export function isPastDateTime(dateStr: string, timeStr: string): boolean {
  const minutes = parseTimeToMinutes(timeStr);
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const target = new Date(`${dateStr}T00:00:00`);
  target.setHours(hours, mins, 0, 0);
  return target.getTime() < Date.now();
}

export function assertPositiveInt(value: number, fieldName: string) {
  if (!Number.isInteger(value) || value <= 0) {
    throw new BadRequestException(
      `${fieldName} must be a positive whole number.`,
    );
  }
}

export function assertNonNegativeInt(value: number, fieldName: string) {
  if (!Number.isInteger(value) || value < 0) {
    throw new BadRequestException(
      `${fieldName} must be a whole number of 0 or more.`,
    );
  }
}
