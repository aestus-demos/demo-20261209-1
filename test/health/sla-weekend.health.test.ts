import { describe, expect, it } from "vitest";
import { slaDueAt } from "../../src/tickets/sla.js";

describe("sla-weekend", () => {
  it("pauses the first-response clock over the whole weekend", () => {
    // Friday 16:00 UTC, P2 (4 business hours): 1h on Friday, 3h on Monday.
    expect(slaDueAt("P2", "2026-12-04T16:00:00Z")).toBe("2026-12-07T12:00:00.000Z");
  });
});
