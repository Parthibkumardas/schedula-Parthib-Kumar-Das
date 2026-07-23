import { BadRequestException } from '@nestjs/common';

// Accepts 24-hour "HH:mm" format, e.g. "10:00", "13:30".
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Parses a "HH:mm" string into total minutes since midnight.
 * Throws BadRequestException if the format is invalid.
 */
export function parseTimeToMinutes(time: string): number {
  if (!TIME_REGEX.test(time)) {
    throw new BadRequestException(
      `Invalid time format: "${time}". Expected 24-hour "HH:mm", e.g. "14:00".`,
    );
  }
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Validates that startTime is strictly before endTime.
 * Throws BadRequestException otherwise (covers invalid ranges like 3PM-1PM).
 */
export function assertValidTimeRange(startTime: string, endTime: string) {
  const start = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);
  if (start >= end) {
    throw new BadRequestException(
      `Invalid time range: startTime (${startTime}) must be before endTime (${endTime}).`,
    );
  }
}

/**
 * True if [startA, endA] overlaps with [startB, endB].
 * Touching boundaries (e.g. 10:00-11:00 and 11:00-12:00) are NOT overlaps.
 */
export function rangesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string,
): boolean {
  const sA = parseTimeToMinutes(startA);
  const eA = parseTimeToMinutes(endA);
  const sB = parseTimeToMinutes(startB);
  const eB = parseTimeToMinutes(endB);
  return sA < eB && sB < eA;
}

// Accepts "YYYY-MM-DD".
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validates a "YYYY-MM-DD" date string and returns a Date object (UTC midnight).
 * Throws BadRequestException if invalid (bad format OR a non-existent
 * calendar date like 2026-02-30).
 */
export function parseAndValidateDate(dateStr: string): Date {
  if (!DATE_REGEX.test(dateStr)) {
    throw new BadRequestException(
      `Invalid date format: "${dateStr}". Expected "YYYY-MM-DD".`,
    );
  }
  const date = new Date(`${dateStr}T00:00:00Z`);
  const [year, month, day] = dateStr.split('-').map(Number);
  const isRealDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() + 1 === month &&
    date.getUTCDate() === day;
  if (!isRealDate) {
    throw new BadRequestException(`"${dateStr}" is not a valid calendar date.`);
  }
  return date;
}
