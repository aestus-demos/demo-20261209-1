import { describe, expect, it } from "vitest";
import { createApi } from "../../src/api/handler.js";
import { TicketStore } from "../../src/tickets/store.js";
import { TICKET_LIST_HTML, buildExportUrl } from "../../src/ui/ticket-list.js";

describe("buildExportUrl", () => {
  it("has no query when no filters are set", () => {
    expect(buildExportUrl({})).toBe("/tickets/export.csv");
    expect(buildExportUrl({ status: "", tag: "  " })).toBe("/tickets/export.csv");
  });

  it("sends the active status and tag filters", () => {
    expect(buildExportUrl({ status: "open", tag: "refund" })).toBe("/tickets/export.csv?status=open&tag=refund");
    expect(buildExportUrl({ tag: " a&b " })).toBe("/tickets/export.csv?tag=a%26b");
  });
});

describe("ticket list page", () => {
  it("is served at / with an Export CSV button and its loading and error states", () => {
    const res = createApi(new TicketStore())("GET", "/");
    expect(res.status).toBe(200);
    expect(res.headers?.["content-type"]).toMatch(/^text\/html/);
    expect(res.body).toBe(TICKET_LIST_HTML);
    expect(TICKET_LIST_HTML).toContain('id="export"');
    expect(TICKET_LIST_HTML).toContain("Export CSV");
    expect(TICKET_LIST_HTML).toContain("Exporting...");
    expect(TICKET_LIST_HTML).toContain('role="alert"');
  });

  it("embeds a page script that parses", () => {
    const script = /<script>([\s\S]*)<\/script>/.exec(TICKET_LIST_HTML)?.[1] ?? "";
    expect(() => new Function(script)).not.toThrow();
  });
});
