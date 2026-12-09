import type { Priority } from "./types.js";

/** Support hours are 09:00 to 17:00 UTC, Monday to Friday. */
export const BUSINESS_START_HOUR = 9;
export const BUSINESS_END_HOUR = 17;

/** First-response targets, in business hours. */
export const SLA_HOURS: Record<Priority, number> = {
  P1: 2,
  P2: 4,
  P3: 8,
  P4: 24,
};

const MINUTE = 60_000;

function isWeekend(date: Date): boolean {
  const day = date.getUTCDay();
  return day === 0 || day === 6;
}

function startOfNextBusinessDay(date: Date): Date {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + 1);
  next.setUTCHours(BUSINESS_START_HOUR, 0, 0, 0);
  return next;
}

export function addBusinessHours(start: Date, hours: number): Date {
  let remaining = Math.round(hours * 60);
  let cursor = new Date(start.getTime());

  for (;;) {
    if (isWeekend(cursor)) {
      cursor = startOfNextBusinessDay(cursor);
      continue;
    }
    const minuteOfDay = cursor.getUTCHours() * 60 + cursor.getUTCMinutes();
    if (minuteOfDay < BUSINESS_START_HOUR * 60) {
      cursor.setUTCHours(BUSINESS_START_HOUR, 0, 0, 0);
      continue;
    }
    const leftToday = BUSINESS_END_HOUR * 60 - minuteOfDay;
    if (leftToday <= 0) {
      cursor = startOfNextBusinessDay(cursor);
      continue;
    }
    const step = Math.min(remaining, leftToday);
    cursor = new Date(cursor.getTime() + step * MINUTE);
    remaining -= step;
    if (remaining === 0) return cursor;
  }
}

/** When the first response is due, as an ISO timestamp. */
export function slaDueAt(priority: Priority, createdAt: string): string {
  return addBusinessHours(new Date(createdAt), SLA_HOURS[priority]).toISOString();
}
