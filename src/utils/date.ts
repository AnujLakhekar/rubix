

// src/utils/date.ts
import type { DateInput } from "../types/types";

const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

/**
 * Safely normalizes a Date, ISO string, timestamp, or "Sun, 29 Jan 23" format
 * to midnight local time for accurate calendar-day comparisons.
 */
export function normalizeToStartOfDay(input: DateInput): Date | null {
  let date: Date;

  if (input instanceof Date) {
    date = new Date(input.getTime());
  } else if (typeof input === "number") {
    date = new Date(input);
  } else if (typeof input === "string") {
    // Handle custom format like "Sun, 29 Jan 23"
    const customMatch = input.match(/^[A-Za-z]+,\s+(\d{1,2})\s+([A-Za-z]{3})\s+(\d{2})$/);
    if (customMatch) {
      const [, dayStr, monthStr, yearStr] = customMatch;
      const monthIndex = SHORT_MONTHS.findIndex(
        (m) => m.toLowerCase() === monthStr.toLowerCase()
      );
      if (monthIndex !== -1) {
        date = new Date(2000 + Number(yearStr), monthIndex, Number(dayStr));
      } else {
        date = new Date(input);
      }
    } else {
      date = new Date(input);
    }
  } else {
    return null;
  }

  if (Number.isNaN(date.getTime())) return null;

  date.setHours(0, 0, 0, 0);
  return date;
}

/**
 * Returns the exact difference in calendar days between `target` and `base` (defaults to now).
 * Negative = past (-1 = Yesterday), 0 = Today, Positive = future (1 = Tomorrow).
 */
export function getDayDiff(target: DateInput, base: DateInput = new Date()): number | null {
  const targetDay = normalizeToStartOfDay(target);
  const baseDay = normalizeToStartOfDay(base);

  if (!targetDay || !baseDay) return null;

  const MS_PER_DAY = 1000 * 60 * 60 * 24;
  return Math.round((targetDay.getTime() - baseDay.getTime()) / MS_PER_DAY);
}

/**
 * Formats a date into "Sun, 29 Jan 23" style (matching your existing NotesWindow cards).
 */
export function formatShortCardDate(input: DateInput = new Date()): string {
  const date = normalizeToStartOfDay(input);
  if (!date) return String(input);

  const dayName = SHORT_DAYS[date.getDay()];
  const dayNum = String(date.getDate()).padStart(2, "0");
  const monthName = SHORT_MONTHS[date.getMonth()];
  const shortYear = String(date.getFullYear()).slice(-2);

  return `${dayName}, ${dayNum} ${monthName} ${shortYear}`;
}

/**
 * Converts a date into a smart relative label:
 * "Today", "Yesterday", "Tomorrow", "3 days ago", "In 4 days", "Last week", or fallback formatted date.
 */
export function formatRelativeDate(
  input: DateInput,
  options: { maxRelativeDays?: number; baseDate?: DateInput } = {}
): string {
  const { maxRelativeDays = 7, baseDate = new Date() } = options;
  const diff = getDayDiff(input, baseDate);

  if (diff === null) return String(input);
  if (diff === 0) return "Today";
  if (diff === -1) return "Yesterday";
  if (diff === 1) return "Tomorrow";

  if (diff < 0 && Math.abs(diff) <= maxRelativeDays) {
    return diff === -7 ? "Last week" : `${Math.abs(diff)} days ago`;
  }

  if (diff > 0 && diff <= maxRelativeDays) {
    return diff === 7 ? "Next week" : `In ${diff} days`;
  }

  return formatShortCardDate(input);
}

/**
 * Quick boolean helpers for filtering or badge styling (e.g., highlighting overdue tasks).
 */
export const isToday = (input: DateInput): boolean => getDayDiff(input) === 0;
export const isYesterday = (input: DateInput): boolean => getDayDiff(input) === -1;
export const isTomorrow = (input: DateInput): boolean => getDayDiff(input) === 1;
export const isPast = (input: DateInput): boolean => (getDayDiff(input) ?? 0) < 0;
export const isFuture = (input: DateInput): boolean => (getDayDiff(input) ?? 0) > 0;

/**
 * Helper to generate relative Date objects (useful for mock data or quick-pick buttons).
 */
export function addDays(days: number, base: Date = new Date()): Date {
  const result = new Date(base);
  result.setDate(result.getDate() + days);
  return result;
}