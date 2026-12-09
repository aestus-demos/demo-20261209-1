import { computePriority } from "./priority.js";
import { slaDueAt } from "./sla.js";
import type { NewTicket, Status, Ticket } from "./types.js";

/** In-memory ticket store. Ticket ids run ND-1001, ND-1002, ... */
export class TicketStore {
  private readonly tickets: Ticket[] = [];
  private nextNumber = 1001;

  constructor(private readonly now: () => Date = () => new Date()) {}

  create(input: NewTicket): Ticket {
    const createdAt = this.now().toISOString();
    const priority = computePriority(input);
    const ticket: Ticket = {
      id: `ND-${this.nextNumber++}`,
      subject: input.subject,
      body: input.body,
      customer: input.customer,
      status: "open",
      priority,
      tags: input.tags ?? [],
      createdAt,
      dueAt: slaDueAt(priority, createdAt),
    };
    this.tickets.push(ticket);
    return ticket;
  }

  get(id: string): Ticket | undefined {
    return this.tickets.find((ticket) => ticket.id === id);
  }

  list(): readonly Ticket[] {
    return this.tickets;
  }

  setStatus(id: string, status: Status): Ticket | undefined {
    const ticket = this.get(id);
    if (ticket) ticket.status = status;
    return ticket;
  }
}
