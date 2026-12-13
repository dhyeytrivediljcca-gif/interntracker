import {
  addDays,
  differenceInCalendarDays,
  endOfDay,
  min as minDate,
  startOfDay,
} from "date-fns";

/**
 * InternTrack Week Definition:
 * - Week 1 starts on the internship `startDate` (inclusive, normalized to calendar day).
 * - Each week spans 7 consecutive calendar days:
 *   Week N starts at `startDate + (N - 1) * 7 days` and ends at `min(startDate + N * 7 - 1 days, endDate)`.
 * - Total weeks = `ceil(totalInclusiveDays / 7)`.
 * - A report is considered OVERDUE when the current calendar day is strictly after `weekEndDate`
 *   and no report has been submitted (`NOT_SUBMITTED`).
 */
export interface ComputedWeekWindow {
  weekNumber: number;
  weekStartDate: Date;
  weekEndDate: Date;
  isCurrent: boolean;
  isPastDue: boolean;
  isFuture: boolean;
}

export function calculateInternshipDuration(startDate: Date, endDate: Date) {
  const start = startOfDay(startDate);
  const end = startOfDay(endDate);
  const inclusiveDays = Math.max(1, differenceInCalendarDays(end, start) + 1);
  const durationWeeks = Math.max(1, Math.ceil(inclusiveDays / 7));
  return { durationDays: inclusiveDays, durationWeeks };
}

export function getWeekWindow(
  internshipStartDate: Date,
  internshipEndDate: Date,
  weekNumber: number,
  referenceDate: Date = new Date()
): ComputedWeekWindow {
  const start = startOfDay(internshipStartDate);
  const end = startOfDay(internshipEndDate);
  const today = startOfDay(referenceDate);

  const weekStartDate = addDays(start, (weekNumber - 1) * 7);
  const rawWeekEnd = addDays(weekStartDate, 6);
  const weekEndDate = minDate([rawWeekEnd, end]);

  const isFuture = today < weekStartDate;
  const isPastDue = today > endOfDay(weekEndDate);
  const isCurrent = today >= weekStartDate && today <= endOfDay(weekEndDate);

  return {
    weekNumber,
    weekStartDate,
    weekEndDate,
    isCurrent,
    isPastDue,
    isFuture,
  };
}

export function getAllWeekWindows(
  internshipStartDate: Date,
  internshipEndDate: Date,
  referenceDate: Date = new Date()
): ComputedWeekWindow[] {
  const { durationWeeks } = calculateInternshipDuration(
    internshipStartDate,
    internshipEndDate
  );
  const windows: ComputedWeekWindow[] = [];
  for (let week = 1; week <= durationWeeks; week++) {
    windows.push(
      getWeekWindow(internshipStartDate, internshipEndDate, week, referenceDate)
    );
  }
  return windows;
}

export function getCurrentWeekNumber(
  internshipStartDate: Date,
  internshipEndDate: Date,
  referenceDate: Date = new Date()
): number {
  const start = startOfDay(internshipStartDate);
  const today = startOfDay(referenceDate);
  const { durationWeeks } = calculateInternshipDuration(
    internshipStartDate,
    internshipEndDate
  );
  if (today < start) return 1;
  const elapsedDays = differenceInCalendarDays(today, start);
  const calculatedWeek = Math.floor(elapsedDays / 7) + 1;
  return Math.min(Math.max(1, calculatedWeek), durationWeeks);
}
