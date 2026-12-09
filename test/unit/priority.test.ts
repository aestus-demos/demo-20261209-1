import { describe, expect, it } from "vitest";
import { computePriority, mentionsUrgency } from "../../src/tickets/priority.js";
import { acme, bloom, solo } from "./fixtures.js";

describe("computePriority", () => {
  it("makes an urgent ticket from a VIP customer P1", () => {
    expect(computePriority({ subject: "urgent: exports failing", body: "", customer: acme })).toBe("P1");
  });

  it("makes any urgent ticket at least P2", () => {
    expect(computePriority({ subject: "Help", body: "we have data loss on the import", customer: solo })).toBe("P2");
  });

  it("makes enterprise tickets P2 even when calm", () => {
    expect(computePriority({ subject: "Invoice copy", body: "Could you resend it?", customer: { ...acme, vip: false } })).toBe("P2");
  });

  it("ranks pro above free", () => {
    expect(computePriority({ subject: "Question", body: "How do tags work?", customer: bloom })).toBe("P3");
    expect(computePriority({ subject: "Question", body: "How do tags work?", customer: solo })).toBe("P4");
  });
});

describe("mentionsUrgency", () => {
  it("finds a phrase inside a sentence", () => {
    expect(mentionsUrgency("since this morning there is an outage in EU")).toBe(true);
  });

  it("ignores calm text", () => {
    expect(mentionsUrgency("Feature request: dark mode")).toBe(false);
  });
});
