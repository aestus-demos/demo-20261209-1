import { describe, expect, it } from "vitest";
import { paginate } from "../../src/tickets/pagination.js";

const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

describe("paginate", () => {
  it("returns the first page by default", () => {
    const page = paginate(range(40), 1, 20);
    expect(page.items).toEqual(range(20));
    expect(page.totalPages).toBe(2);
  });

  it("returns the second page", () => {
    expect(paginate(range(40), 2, 20).items[0]).toBe(21);
  });

  it("returns a single page when everything fits", () => {
    const page = paginate(range(5), 1, 10);
    expect(page.items).toHaveLength(5);
    expect(page.totalPages).toBe(1);
  });

  it("returns one empty page for no items", () => {
    expect(paginate([], 1, 10)).toMatchObject({ items: [], total: 0, totalPages: 1 });
  });

  it("refuses a bad page size", () => {
    expect(() => paginate(range(5), 1, 0)).toThrow(RangeError);
    expect(() => paginate(range(5), 1, 101)).toThrow(RangeError);
  });
});
