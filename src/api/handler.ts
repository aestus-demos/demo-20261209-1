import { paginate } from "../tickets/pagination.js";
import { searchTickets } from "../tickets/search.js";
import type { TicketStore } from "../tickets/store.js";
import type { Customer, NewTicket, Status } from "../tickets/types.js";

export interface ApiResponse {
  status: number;
  body: unknown;
}

const STATUSES: readonly Status[] = ["open", "pending", "solved"];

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
export function createApi(store: TicketStore) {
  return function handle(method: string, target: string, body?: unknown): ApiResponse {
    const url = new URL(target, "http://northwind.local");
    const parts = url.pathname.split("/").filter(Boolean);

    if (parts[0] !== "tickets" || parts.length > 2) {
      return { status: 404, body: { error: "not found" } };
    }

    if (parts.length === 1 && method === "GET") {
      const status = url.searchParams.get("status");
      if (status !== null && !STATUSES.includes(status as Status)) {
        return { status: 400, body: { error: "unknown status" } };
      }
      const page = toPositiveInt(url.searchParams.get("page"), 1);
      const pageSize = toPositiveInt(url.searchParams.get("pageSize"), 20);
      if (page === undefined || pageSize === undefined || pageSize > 100) {
        return { status: 400, body: { error: "page and pageSize must be positive integers (pageSize at most 100)" } };
      }
      const matches = searchTickets(store.list(), {
        q: url.searchParams.get("q") ?? undefined,
        status: (status as Status | null) ?? undefined,
        tag: url.searchParams.get("tag") ?? undefined,
      });
      return { status: 200, body: paginate(matches, page, pageSize) };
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
