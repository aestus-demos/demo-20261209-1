import { ticketsToCsv } from "../tickets/csv.js";
import { paginate } from "../tickets/pagination.js";
import { searchTickets } from "../tickets/search.js";
import type { TicketStore } from "../tickets/store.js";
import type { Customer, NewTicket, Status, Ticket } from "../tickets/types.js";
import { TICKET_LIST_HTML } from "../ui/ticket-list.js";

export interface ApiResponse {
  status: number;
  body: unknown;
  /** When set, `body` is sent as-is (a string) instead of JSON. */
  headers?: Record<string, string>;
}

export interface ApiOptions {
  /** Whether the caller may see a ticket. Applies to the list and the export. Defaults to all tickets. */
  canView?: (ticket: Ticket) => boolean;
}

const STATUSES: readonly Status[] = ["open", "pending", "solved"];
const EXPORT_PATH = "export.csv";

function parseNewTicket(input: unknown): NewTicket | string {
  if (typeof input !== "object" || input === null) return "body must be a JSON object";
  const { subject, body, customer, tags } = input as Record<string, unknown>;
  if (typeof subject !== "string" || subject.trim() === "") return "subject is required";
  if (typeof body !== "string") return "body is required";
  if (tags !== undefined && !(Array.isArray(tags) && tags.every((t) => typeof t === "string"))) {
    return "tags must be a list of strings";
  }
  return { subject: subject.trim(), body, customer: customer as Customer, tags: tags as string[] | undefined };
}

function toPositiveInt(value: string | null, fallback: number): number | undefined {
  if (value === null) return fallback;
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : undefined;
}

/**
 * The Northwind Desk HTTP API, as a plain function so it can be tested
 * without a server. `target` is the path with its query string.
 */
export function createApi(store: TicketStore, options: ApiOptions = {}) {
  const canView = options.canView ?? (() => true);

  /** The list view's filtering, shared by the list and the CSV export. */
  function matchingTickets(url: URL): { tickets: Ticket[] } | { error: string } {
    const status = url.searchParams.get("status");
    if (status !== null && !STATUSES.includes(status as Status)) return { error: "unknown status" };
    const visible = store.list().filter(canView);
    return {
      tickets: searchTickets(visible, {
        q: url.searchParams.get("q") ?? undefined,
        status: (status as Status | null) ?? undefined,
        tag: url.searchParams.get("tag") ?? undefined,
      }),
    };
  }

  return function handle(method: string, target: string, body?: unknown): ApiResponse {
    const url = new URL(target, "http://northwind.local");
    const parts = url.pathname.split("/").filter(Boolean);

    if (parts.length === 0 && method === "GET") {
      return { status: 200, body: TICKET_LIST_HTML, headers: { "content-type": "text/html; charset=utf-8" } };
    }

    if (parts[0] !== "tickets" || parts.length > 2) {
      return { status: 404, body: { error: "not found" } };
    }

    if (parts.length === 1 && method === "GET") {
      const page = toPositiveInt(url.searchParams.get("page"), 1);
      const pageSize = toPositiveInt(url.searchParams.get("pageSize"), 20);
      const matches = matchingTickets(url);
      if ("error" in matches) return { status: 400, body: { error: matches.error } };
      if (page === undefined || pageSize === undefined || pageSize > 100) {
        return { status: 400, body: { error: "page and pageSize must be positive integers (pageSize at most 100)" } };
      }
      return { status: 200, body: paginate(matches.tickets, page, pageSize) };
    }

    if (parts.length === 2 && parts[1] === EXPORT_PATH && method === "GET") {
      const matches = matchingTickets(url);
      if ("error" in matches) return { status: 400, body: { error: matches.error } };
      return {
        status: 200,
        body: ticketsToCsv(matches.tickets),
        headers: {
          "content-type": "text/csv; charset=utf-8",
          "content-disposition": 'attachment; filename="tickets.csv"',
        },
      };
    }

    if (parts.length === 1 && method === "POST") {
      const parsed = parseNewTicket(body);
      if (typeof parsed === "string") return { status: 400, body: { error: parsed } };
      return { status: 201, body: store.create(parsed) };
    }

    if (parts.length === 2 && method === "GET") {
      const ticket = store.get(parts[1] ?? "");
      return ticket ? { status: 200, body: ticket } : { status: 404, body: { error: "ticket not found" } };
    }

    return { status: 405, body: { error: "method not allowed" } };
  };
}
