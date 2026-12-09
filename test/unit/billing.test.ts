import { describe, expect, it } from "vitest";
import { buildInvoice } from "../../src/billing/invoice.js";
import { daysInMonth } from "../../src/billing/pricing.js";
import { prorateSeatChange } from "../../src/billing/proration.js";

describe("daysInMonth", () => {
  it("knows month lengths, leap years included", () => {
    expect(daysInMonth(2027, 0)).toBe(31);
    expect(daysInMonth(2027, 1)).toBe(28);
    expect(daysInMonth(2028, 1)).toBe(29);
    expect(daysInMonth(2027, 3)).toBe(30);
  });
});

describe("prorateSeatChange", () => {
  it("charges the full month when seats are added on the 1st", () => {
    expect(prorateSeatChange({ plan: "pro", seatsBefore: 3, seatsAfter: 4, changeDate: "2026-07-01" })).toBe(1_900);
  });

  it("charges for the days left, change day included", () => {
    // July 2026: 31 days, 1 seat added on the 22nd -> 10 days billed
    expect(prorateSeatChange({ plan: "enterprise", seatsBefore: 10, seatsAfter: 11, changeDate: "2026-07-22" })).toBe(1_581);
  });

  it("credits removed seats", () => {
    expect(prorateSeatChange({ plan: "pro", seatsBefore: 4, seatsAfter: 2, changeDate: "2026-12-01" })).toBe(-3_800);
  });
});

describe("buildInvoice", () => {
  it("adds tax on the subtotal", () => {
    const invoice = buildInvoice(
      [
        { description: "Pro plan, 4 seats", amountCents: 7_600 },
        { description: "Seat change", amountCents: 1_581 },
      ],
      0.2,
    );
    expect(invoice).toMatchObject({ subtotalCents: 9_181, taxCents: 1_836, totalCents: 11_017 });
  });

  it("refuses a tax rate above 100%", () => {
    expect(() => buildInvoice([], 1.5)).toThrow(RangeError);
  });
});
