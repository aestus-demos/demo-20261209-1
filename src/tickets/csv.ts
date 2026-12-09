import type { Ticket } from "./types.js";

export const CSV_COLUMNS = ["id", "subject", "body", "status", "priority", "customer", "tags", "created_at", "due_at"] as const;

const UTF8_BOM = "\uFEFF";
const FORMULA_START = /^[=+\-@\t\r]/;

/** Escapes one CSV field (RFC 4180) and neutralises spreadsheet formulas. */
export function csvField(value: string, { text = true }: { text?: boolean } = {}): string {
  const safe = text && FORMULA_START.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

/** Renders tickets as CSV: UTF-8 with a BOM so spreadsheets detect the encoding, CRLF line ends. */
export function ticketsToCsv(tickets: readonly Ticket[]): string {
  const rows = tickets.map((t) =>
    [
      csvField(t.id, { text: false }),
      csvField(t.subject),
      csvField(t.body),
      csvField(t.status, { text: false }),
      csvField(t.priority, { text: false }),
      csvField(t.customer.name),
      csvField(t.tags.join(";")),
      csvField(t.createdAt, { text: false }),
      csvField(t.dueAt, { text: false }),
    ].join(","),
  );
  return UTF8_BOM + [CSV_COLUMNS.join(","), ...rows].join("\r\n") + "\r\n";
}
