import { describe, expect, it } from "vitest";
import { prorateSeatChange } from "../../src/billing/proration.js";

describe("billing-proration", () => {
  it("bills half a month for seats added on 15 February", () => {
    // February 2027 has 28 days. Adding 2 pro seats on the 15th bills 14 of 28 days.
    const charge = prorateSeatChange({ plan: "pro", seatsBefore: 5, seatsAfter: 7, changeDate: "2027-02-15" });
    expect(charge).toBe(1_900);
  });
});
