import type { Plan } from "../tickets/types.js";

/** Monthly price of one seat, in cents. */
export const SEAT_PRICE_CENTS: Record<Plan, number> = {
  free: 0,
  pro: 1_900,
  enterprise: 4_900,
};

/** Days in a month. `monthIndex` is zero-based, like Date#getUTCMonth. */
export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}
