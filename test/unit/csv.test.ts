import { describe, expect, it } from "vitest";
import { createApi } from "../../src/api/handler.js";
import { CSV_COLUMNS, csvField, ticketsToCsv } from "../../src/tickets/csv.js";
import { TicketStore } from "../../src/tickets/store.js";
import type { Ticket } from "../../src/tickets/types.js";
import { acme, bloom } from "./fixtures.js";

const BOM = "\uFEFF";

function seeded(options?: Parameters<typeof createApi>[1]) {
  const store = new TicketStore(() => new Date("2026-12-08T10:00:00Z"));
  const handle = createApi(store, options);
  handle("POST", "/tickets", { subject: "Refund A", body: "", customer: bloom, tags: ["refund"] });
  handle("POST", "/tickets", { subject: "Refund B", body: "", customer: acme, tags: ["refund", "vip"] });
  handle("POST", "/tickets", { subject: "Login broken", body: "", customer: bloom, tags: ["bug"] });
  store.setStatus("ND-1002", "solved");
  return handle;
}

const exportIds = (body: unknown) =>
  (body as string)
    .split("\r\n")
    .slice(1)
    .filter(Boolean)
    .map((line) => line.split(",")[0]);

describe("csvField", () => {
  it("leaves plain values alone", () => {
    expect(csvField("hello world")).toBe("hello world");
  });

  it("quotes commas, quotes and newlines", () => {
    expect(csvField("a,b")).toBe('"a,b"');
    expect(csvField('say "hi"')).toBe('"say ""hi"""');
    expect(csvField("line1\nline2")).toBe('"line1\nline2"');
    expect(csvField("line1\r\nline2")).toBe('"line1\r\nline2"');
  });

  it("neutralises spreadsheet formulas in free text", () => {
    expect(csvField("=SUM(A1:A9)")).toBe("'=SUM(A1:A9)");
    expect(csvField("@cmd")).toBe("'@cmd");
    expect(csvField('+1,"x"')).toBe(`"'+1,""x"""`);
  });
});

describe("ticketsToCsv", () => {
  const ticket: Ticket = {
    id: "ND-1001",
    subject: 'Export, "broken"',
    body: "first\nsecond",
    customer: bloom,
    status: "open",
    priority: "P3",
    tags: ["refund", "vip"],
    createdAt: "2026-12-08T10:00:00.000Z",
    dueAt: "2026-12-09T10:00:00.000Z",
  };

  it("writes a UTF-8 BOM, the header and CRLF-terminated rows", () => {
    const csv = ticketsToCsv([ticket]);
    expect(csv.startsWith(BOM + CSV_COLUMNS.join(",") + "\r\n")).toBe(true);
    expect(csv).toBe(
      BOM +
        "id,subject,body,status,priority,customer,tags,created_at,due_at\r\n" +
        'ND-1001,"Export, ""broken""","first\nsecond",open,P3,Bloom Florists,refund;vip,2026-12-08T10:00:00.000Z,2026-12-09T10:00:00.000Z\r\n',
    );
  });

  it("keeps non-ASCII text intact", () => {
    expect(ticketsToCsv([{ ...ticket, subject: "Café – 注文" }])).toContain("Café – 注文");
  });

  it("gives only the header for no tickets", () => {
    expect(ticketsToCsv([])).toBe(BOM + CSV_COLUMNS.join(",") + "\r\n");
  });
});

describe("GET /tickets/export.csv", () => {
  it("returns a CSV with download headers", () => {
    const res = seeded()("GET", "/tickets/export.csv");
    expect(res.status).toBe(200);
    expect(res.headers).toMatchObject({
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="tickets.csv"',
    });
    expect(typeof res.body).toBe("string");
    expect(exportIds(res.body)).toEqual(["ND-1001", "ND-1002", "ND-1003"]);
  });

  it.each([
    "?status=open",
    "?status=solved",
    "?tag=refund",
    "?status=solved&tag=refund",
    "?q=login",
    "?status=pending",
    "?tag=nope",
  ])("exports the same tickets as the list view for %s", (query) => {
    const handle = seeded();
    const list = handle("GET", `/tickets${query}&pageSize=100`) as { body: { items: Ticket[] } };
    const csv = handle("GET", `/tickets/export.csv${query}`);
    expect(exportIds(csv.body)).toEqual(list.body.items.map((t) => t.id));
  });

  it("returns only the header when nothing matches", () => {
    const res = seeded()("GET", "/tickets/export.csv?tag=nope");
    expect(res.status).toBe(200);
    expect(res.body).toBe(BOM + CSV_COLUMNS.join(",") + "\r\n");
  });

  it("refuses an unknown status", () => {
    expect(seeded()("GET", "/tickets/export.csv?status=lost").status).toBe(400);
  });

  it("excludes tickets the caller cannot see, in the list and the export", () => {
    const handle = seeded({ canView: (t) => t.customer.id === "c_bloom" });
    expect(exportIds(handle("GET", "/tickets/export.csv").body)).toEqual(["ND-1001", "ND-1003"]);
    expect(exportIds(handle("GET", "/tickets/export.csv?tag=refund").body)).toEqual(["ND-1001"]);
    expect(handle("GET", "/tickets")).toMatchObject({ body: { total: 2 } });
  });

  it("escapes special characters in exported tickets", () => {
    const store = new TicketStore(() => new Date("2026-12-08T10:00:00Z"));
    const handle = createApi(store);
    handle("POST", "/tickets", { subject: '=HYPERLINK("x"), "quoted"', body: "a,b\nc", customer: bloom, tags: ["x,y"] });
    const lines = (handle("GET", "/tickets/export.csv").body as string).split("\r\n");
    expect(lines[1]).toContain(`"'=HYPERLINK(""x""), ""quoted"""`);
    expect(lines[1]).toContain('"x,y"');
  });

  it("does not shadow reading a ticket by id", () => {
    expect(seeded()("GET", "/tickets/ND-1001").status).toBe(200);
  });
});
