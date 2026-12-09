import type { Customer, Priority } from "./types.js";

const URGENT_PHRASES = ["urgent", "outage", "cannot log in", "data loss"];

export function mentionsUrgency(text: string): boolean {
  return URGENT_PHRASES.some((phrase) => text.includes(phrase));
}

/**
 * P1: an urgent ticket from a VIP customer.
 * P2: any urgent ticket, or any enterprise customer.
 * P3: pro customers. P4: everyone else.
 */
export function computePriority(input: {
  subject: string;
  body: string;
  customer: Customer;
}): Priority {
  const urgent = mentionsUrgency(`${input.subject}\n${input.body}`);
  if (urgent && input.customer.vip) return "P1";
  if (urgent || input.customer.plan === "enterprise") return "P2";
  if (input.customer.plan === "pro") return "P3";
  return "P4";
}
