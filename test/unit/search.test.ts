import { describe, expect, it } from "vitest";
import { searchTickets } from "../../src/tickets/search.js";
import { TicketStore } from "../../src/tickets/store.js";
import { bloom, solo } from "./fixtures.js";

function seeded() {
  const store = new TicketStore(() => new Date("2026-12-08T10:00:00Z"));
  store.create({ subject: "Login page is slow", body: "Takes 10s", customer: bloom, tags: ["performance"] });
  store.create({ subject: "Refund request", body: "Charged twice", customer: solo, tags: ["billing"] });
  store.setStatus("ND-1002", "solved");
  return store.list();
}

describe("searchTickets", () => {
  it("matches text without regard to case", () => {
    expect(searchTickets(seeded(), { q: "LOGIN" }).map((t) => t.id)).toEqual(["ND-1001"]);
  });

  it("filters by status and tag", () => {
    expect(searchTickets(seeded(), { status: "solved" }).map((t) => t.id)).toEqual(["ND-1002"]);
    expect(searchTickets(seeded(), { tag: "performance" }).map((t) => t.id)).toEqual(["ND-1001"]);
  });
});
