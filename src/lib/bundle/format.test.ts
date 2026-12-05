import { describe, expect, it } from "vitest";
import { billingSuffix, formatPrice, formatPriceLabel } from "./format";

describe("price formatting", () => {
  it("formats US dollars", () => {
    expect(formatPrice(27.98)).toBe("$27.98");
    expect(formatPrice(1234.5)).toBe("$1,234.50");
  });

  it('shows "FREE" for zero and appends the billing suffix otherwise', () => {
    expect(formatPriceLabel(0, "/mo")).toBe("FREE");
    expect(formatPriceLabel(9.99, "/mo")).toBe("$9.99/mo");
    expect(formatPriceLabel(20.98)).toBe("$20.98");
  });

  it('uses "/mo" only for monthly billing', () => {
    expect(billingSuffix({ billing: "monthly" })).toBe("/mo");
    expect(billingSuffix({ billing: "once" })).toBe("");
    expect(billingSuffix({})).toBe("");
  });
});
