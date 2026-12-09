import type { Status, Ticket } from "./types.js";

export interface TicketFilter {
  q?: string;
  status?: Status;
  tag?: string;
}

/** Filters tickets. Text search is case-insensitive over subject and body. */
export function searchTickets(tickets: readonly Ticket[], filter: TicketFilter): Ticket[] {
  const q = filter.q?.trim().toLowerCase();
  return tickets.filter((ticket) => {
    if (filter.status && ticket.status !== filter.status) return false;
    if (filter.tag && !ticket.tags.includes(filter.tag)) return false;
    if (q) {
      const text = `${ticket.subject}\n${ticket.body}`.toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });
}
