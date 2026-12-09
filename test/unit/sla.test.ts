import { describe, expect, it } from "vitest";
import { addBusinessHours, slaDueAt } from "../../src/tickets/sla.js";

describe("addBusinessHours", () => {
  it("stays inside the same business day", () => {
    // Tuesday 10:00 + 2h
    expect(addBusinessHours(new Date("2026-12-08T10:00:00Z"), 2).toISOString()).toBe("2026-12-08T12:00:00.000Z");
  });

  it("ends exactly at closing time", () => {
    expect(addBusinessHours(new Date("2026-12-08T13:00:00Z"), 4).toISOString()).toBe("2026-12-08T17:00:00.000Z");
  });

  it("carries over to the next morning", () => {
    // Tuesday 16:00 + 4h = 1h on Tuesday + 3h on Wednesday
    expect(addBusinessHours(new Date("2026-12-08T16:00:00Z"), 4).toISOString()).toBe("2026-12-09T12:00:00.000Z");
  });

  it("skips Saturday and Sunday", () => {
    // Friday 16:00 + 4h = 1h on Friday + 3h on Monday
    expect(addBusinessHours(new Date("2026-12-04T16:00:00Z"), 4).toISOString()).toBe("2026-12-07T12:00:00.000Z");
  });

  it("starts a Sunday ticket at Monday opening time", () => {
    expect(addBusinessHours(new Date("2026-12-06T12:00:00Z"), 2).toISOString()).toBe("2026-12-07T11:00:00.000Z");
  });

  it("starts the clock at opening time for an early ticket", () => {
    expect(addBusinessHours(new Date("2026-12-09T06:30:00Z"), 2).toISOString()).toBe("2026-12-09T11:00:00.000Z");
  });
});

describe("slaDueAt", () => {
  it("uses the target for the priority", () => {
    expect(slaDueAt("P1", "2026-12-08T09:00:00Z")).toBe("2026-12-08T11:00:00.000Z");
    expect(slaDueAt("P3", "2026-12-08T09:00:00Z")).toBe("2026-12-08T17:00:00.000Z");
  });
});
