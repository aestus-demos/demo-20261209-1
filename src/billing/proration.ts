import type { Plan } from "../tickets/types.js";
import { daysInMonth, SEAT_PRICE_CENTS } from "./pricing.js";

export interface SeatChange {
  plan: Plan;
  seatsBefore: number;
  seatsAfter: number;
  /** ISO date of the change. The change day is billed. */
  changeDate: string;
}

/**
 * The charge (or credit, when negative) for a seat change in the middle of a
 * calendar-month billing period, in cents.
 */
export function prorateSeatChange(change: SeatChange): number {
  const date = new Date(change.changeDate);
  const days = daysInMonth(date.getUTCFullYear(), date.getUTCMonth() + 1);
  const daysRemaining = days - date.getUTCDate() + 1;
  const deltaSeats = change.seatsAfter - change.seatsBefore;
  return Math.round((SEAT_PRICE_CENTS[change.plan] * deltaSeats * daysRemaining) / days);
}
