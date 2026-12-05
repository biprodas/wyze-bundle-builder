import { describe, expect, it } from "vitest";
import data from "~/data/bundle.json";
import { parseCatalog } from "./catalog";
import {
  cardLineKey,
  createBundleReducer,
  quantityOf,
  reviewGroups,
  selectedCount,
  totals,
  type BundleAction,
} from "./state";
import type { BundleState } from "./types";

const catalog = parseCatalog(data);
const bundleReducer = createBundleReducer(catalog);

const CAM = "wyze-cam-v4";
const WHITE = `${CAM}::white`;
const BLACK = `${CAM}::black`;

const step = (id: string) => catalog.steps.find((s) => s.id === id)!;
const run = (...actions: BundleAction[]) =>
  actions.reduce<BundleState>(bundleReducer, catalog.initialState);
const lineKeys = (state: BundleState) =>
  reviewGroups(catalog, state).flatMap((g) => g.lines.map((l) => l.key));

describe("seeded state", () => {
  it("opens step 1 and pre-populates the review panel like the design", () => {
    const state = catalog.initialState;
    expect(state.openStepId).toBe("cameras");
    expect(reviewGroups(catalog, state).map((g) => g.label)).toEqual(["Cameras", "Sensors", "Accessories", "Plan"]);
  });

  it("totals the seeded system (see README tradeoffs)", () => {
    const { total, compareAtTotal, savings, monthly } = totals(catalog, reviewGroups(catalog, catalog.initialState));
    expect(total).toBe(209.87);
    expect(savings).toBeCloseTo(compareAtTotal - total, 2);
    expect(monthly).toBe(Math.round((total / catalog.financing.termMonths) * 100) / 100);
  });
});

describe("variants", () => {
  it("tracks each variant's quantity separately", () => {
    const state = run(
      { type: "setQuantity", key: WHITE, quantity: 2 },
      { type: "setQuantity", key: BLACK, quantity: 3 },
    );
    expect(quantityOf(state, WHITE)).toBe(2);
    expect(quantityOf(state, BLACK)).toBe(3);
  });

  it("binds the card stepper to the selected variant without touching the others", () => {
    const cam = catalog.products.find((p) => p.id === CAM)!;
    let state = run({ type: "setQuantity", key: WHITE, quantity: 2 });
    expect(cardLineKey(state, cam)).toBe(WHITE);

    state = bundleReducer(state, { type: "selectVariant", productId: CAM, variantId: "black" });
    expect(cardLineKey(state, cam)).toBe(BLACK);
    expect(quantityOf(state, BLACK)).toBe(0);
    expect(quantityOf(state, WHITE)).toBe(2);
  });

  it("keeps every variant with a count above zero as its own review line", () => {
    const state = run(
      { type: "setQuantity", key: WHITE, quantity: 2 },
      { type: "selectVariant", productId: CAM, variantId: "black" },
      { type: "setQuantity", key: BLACK, quantity: 1 },
    );
    const lines = reviewGroups(catalog, state).find((g) => g.category === "cameras")!.lines.filter((l) => l.product.id === CAM);
    expect(lines.map((l) => [l.key, l.quantity])).toEqual([
      [WHITE, 2],
      [BLACK, 1],
    ]);
    // Several variants of one product are labelled so they can be told apart.
    expect(lines.every((l) => l.showVariant)).toBe(true);
  });
});

describe("quantities", () => {
  it("removes a line from the review panel at zero", () => {
    const state = run({ type: "setQuantity", key: WHITE, quantity: 0 });
    expect(lineKeys(state)).not.toContain(WHITE);
  });

  it("drops a category heading once its last line is removed", () => {
    const state = run({ type: "setQuantity", key: "wyze-microsd-256", quantity: 0 });
    expect(reviewGroups(catalog, state).map((g) => g.category)).not.toContain("accessories");
  });

  it("clamps to the product's limits", () => {
    expect(quantityOf(run({ type: "setQuantity", key: WHITE, quantity: -4 }), WHITE)).toBe(0);
    expect(quantityOf(run({ type: "setQuantity", key: WHITE, quantity: 500 }), WHITE)).toBe(99);
    // The Sense Hub is fixed at 1 (minQuantity = maxQuantity = 1).
    expect(quantityOf(run({ type: "setQuantity", key: "wyze-sense-hub", quantity: 0 }), "wyze-sense-hub")).toBe(1);
  });

  it("returns the same state when nothing changes", () => {
    const state = catalog.initialState;
    expect(bundleReducer(state, { type: "setQuantity", key: WHITE, quantity: quantityOf(state, WHITE) })).toBe(state);
  });

  it("recalculates line totals and the grand total", () => {
    const before = totals(catalog, reviewGroups(catalog, catalog.initialState)).total;
    const cam = catalog.products.find((p) => p.id === CAM)!;
    const state = run({ type: "setQuantity", key: WHITE, quantity: 3 });

    const line = reviewGroups(catalog, state).flatMap((g) => g.lines).find((l) => l.key === WHITE)!;
    expect(line.total).toBeCloseTo(cam.price * 3, 2);
    expect(line.compareAtTotal).toBeCloseTo(cam.compareAtPrice! * 3, 2);
    expect(totals(catalog, reviewGroups(catalog, state)).total).toBeCloseTo(before + cam.price * 2, 2);
  });
});

describe('"N selected" counter', () => {
  it("counts distinct products, not variants or units", () => {
    const state = run(
      { type: "setQuantity", key: WHITE, quantity: 2 },
      { type: "setQuantity", key: BLACK, quantity: 5 },
    );
    // Seed: Cam v4 + Cam Pan v3. Two Cam v4 colours still count once.
    expect(selectedCount(catalog, state, step("cameras"))).toBe(2);
  });

  it("drops to zero when a step has nothing chosen", () => {
    const state = run(
      { type: "setQuantity", key: WHITE, quantity: 0 },
      { type: "setQuantity", key: "wyze-cam-pan-v3::white", quantity: 0 },
    );
    expect(selectedCount(catalog, state, step("cameras"))).toBe(0);
  });
});

describe("plans", () => {
  it("allows only one plan at a time", () => {
    const state = run({ type: "selectPlan", stepId: "plan", productId: "cam-plus" });
    expect(quantityOf(state, "cam-plus")).toBe(1);
    expect(quantityOf(state, "cam-unlimited")).toBe(0);
  });

  it("deselects the plan when it's chosen again", () => {
    const state = run({ type: "selectPlan", stepId: "plan", productId: "cam-unlimited" });
    expect(selectedCount(catalog, state, step("plan"))).toBe(0);
  });
});

describe("accordion", () => {
  it("toggles a step and opens one step at a time", () => {
    expect(run({ type: "toggleStep", stepId: "cameras" }).openStepId).toBeNull();
    expect(run({ type: "toggleStep", stepId: "plan" }).openStepId).toBe("plan");
    expect(run({ type: "openStep", stepId: "sensors" }).openStepId).toBe("sensors");
  });
});
