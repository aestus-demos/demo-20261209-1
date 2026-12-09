import { describe, expect, it } from "vitest";
import { computePriority } from "../../src/tickets/priority.js";

describe("priority-escalation", () => {
  it("escalates a VIP outage written in capitals to P1", () => {
    const priority = computePriority({
      subject: "Outage: Cannot log in",
      body: "Our whole support team is locked out since 08:00.",
      customer: { id: "c_acme", name: "Acme Logistics", plan: "enterprise", vip: true },
    });
    expect(priority).toBe("P1");
  });
});
