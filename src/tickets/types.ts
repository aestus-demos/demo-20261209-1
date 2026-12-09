export type Plan = "free" | "pro" | "enterprise";
export type Status = "open" | "pending" | "solved";
export type Priority = "P1" | "P2" | "P3" | "P4";

export interface Customer {
  id: string;
  name: string;
  plan: Plan;
  vip: boolean;
}

export interface Ticket {
  id: string;
  subject: string;
  body: string;
  customer: Customer;
  status: Status;
  priority: Priority;
  tags: string[];
  createdAt: string;
  dueAt: string;
}

export interface NewTicket {
  subject: string;
  body: string;
  customer: Customer;
  tags?: string[];
}
