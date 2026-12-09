import { describe, expect, it } from "vitest";
import { createApi } from "../../src/api/handler.js";
import { TicketStore } from "../../src/tickets/store.js";
import { bloom } from "./fixtures.js";

function api() {
  return createApi(new TicketStore(() => new Date("2026-12-08T10:00:00Z")));
}

describe("Northwind Desk API", () => {
  it("creates a ticket with a priority and a due time", () => {
    // P3 = 8 business hours: 7h on Tuesday, 1h on Wednesday
    const handle = api();
    const res = handle("POST", "/tickets", { subject: " Export is empty ", body: "CSV has no rows", customer: bloom });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: "ND-1001", subject: "Export is empty", priority: "P3", status: "open", dueAt: "2026-12-09T10:00:00.000Z" });
  });

  it("refuses a ticket with no subject", () => {
    expect(api()("POST", "/tickets", { subject: "", body: "x", customer: bloom }).status).toBe(400);
  });

  it("lists and reads tickets", () => {
    const handle = api();
    handle("POST", "/tickets", { subject: "One", body: "", customer: bloom });
    handle("POST", "/tickets", { subject: "Two", body: "", customer: bloom });
    const list = handle("GET", "/tickets?pageSize=1&page=2");
    expect(list.body).toMatchObject({ total: 2, page: 2, items: [{ subject: "Two" }] });
    expect(handle("GET", "/tickets/ND-1001").status).toBe(200);
    expect(handle("GET", "/tickets/ND-9999").status).toBe(404);
  });

  it("refuses a bad query", () => {
    expect(api()("GET", "/tickets?status=lost").status).toBe(400);
    expect(api()("GET", "/tickets?page=0").status).toBe(400);
  });

  it("answers 404 and 405", () => {
    expect(api()("GET", "/customers").status).toBe(404);
    expect(api()("DELETE", "/tickets").status).toBe(405);
  });
});
