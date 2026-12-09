import { describe, expect, it } from "vitest";
import { createApi } from "../../src/api/handler.js";
import { TicketStore } from "../../src/tickets/store.js";

describe("api-validation", () => {
  it("answers 400 to a new ticket with no customer", () => {
    const handle = createApi(new TicketStore(() => new Date("2026-12-08T10:00:00Z")));
    const res = handle("POST", "/tickets", { subject: "Webhook retries", body: "Do you retry failed webhooks?" });
    expect(res.status).toBe(400);
  });
});
