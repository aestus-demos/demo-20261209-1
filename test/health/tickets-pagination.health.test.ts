import { describe, expect, it } from "vitest";
import { paginate } from "../../src/tickets/pagination.js";

describe("tickets-pagination", () => {
  it("reaches every ticket when walking the pages", () => {
    const ids = Array.from({ length: 25 }, (_, i) => `ND-${1001 + i}`);
    const first = paginate(ids, 1, 10);
    const seen = [...first.items];
    for (let page = 2; page <= first.totalPages; page++) {
      seen.push(...paginate(ids, page, 10).items);
    }
    expect(seen).toEqual(ids);
  });
});
