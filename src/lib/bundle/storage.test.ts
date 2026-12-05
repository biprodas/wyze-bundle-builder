import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import data from "~/data/bundle.json";
import { parseCatalog } from "./catalog";
import { createBundleReducer, type BundleAction } from "./state";
import { loadSystem, saveSystem } from "./storage";

const catalog = parseCatalog(data);
const bundleReducer = createBundleReducer(catalog);

const STORAGE_KEY = "wyze-bundle-builder:v1";

function stubStorage() {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  });
  return store;
}

const saved = (quantities: Record<string, number>, activeVariants: Record<string, string> = {}) =>
  JSON.stringify({ version: 1, savedAt: new Date().toISOString(), quantities, activeVariants });

let store: Map<string, string>;
beforeEach(() => {
  store = stubStorage();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("save my system for later", () => {
  it("restores a saved system exactly", () => {
    const actions: BundleAction[] = [
      { type: "setQuantity", key: "wyze-cam-v4::black", quantity: 3 },
      { type: "selectVariant", productId: "wyze-cam-v4", variantId: "black" },
      { type: "selectPlan", stepId: "plan", productId: "cam-plus" },
      { type: "openStep", stepId: "sensors" },
    ];
    const state = actions.reduce(bundleReducer, catalog.initialState);

    expect(saveSystem(state)).toBe(true);
    const restored = loadSystem(catalog);

    expect(restored?.quantities).toEqual(state.quantities);
    expect(restored?.activeVariants).toEqual(state.activeVariants);
    // The accordion isn't part of the system; it reopens on Step 1.
    expect(restored?.openStepId).toBe(catalog.initialState.openStepId);
  });

  it("returns null when nothing has been saved", () => {
    expect(loadSystem(catalog)).toBeNull();
  });

  it("ignores corrupt or wrongly shaped saves", () => {
    store.set(STORAGE_KEY, "{not json");
    expect(loadSystem(catalog)).toBeNull();

    store.set(STORAGE_KEY, JSON.stringify({ version: 2, quantities: {} }));
    expect(loadSystem(catalog)).toBeNull();
  });

  it("drops products and variants that no longer exist", () => {
    store.set(
      STORAGE_KEY,
      saved(
        { "wyze-cam-v4::white": 1, "wyze-cam-v4::purple": 2, "retired-product": 4, "wyze-cam-v4": 1 },
        { "wyze-cam-v4": "white", "retired-product": "x" },
      ),
    );
    const restored = loadSystem(catalog);
    expect(restored?.quantities).toEqual({ "wyze-cam-v4::white": 1 });
    expect(restored?.activeVariants).toEqual({ "wyze-cam-v4": "white" });
  });

  it("clamps saved quantities to the product's limits", () => {
    store.set(STORAGE_KEY, saved({ "wyze-sense-hub": 5, "wyze-microsd-256": 400 }));
    expect(loadSystem(catalog)?.quantities).toEqual({ "wyze-sense-hub": 1, "wyze-microsd-256": 99 });
  });

  it("reports failure when storage is unavailable", () => {
    vi.stubGlobal("localStorage", {
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      getItem: () => {
        throw new Error("SecurityError");
      },
    });
    expect(saveSystem(catalog.initialState)).toBe(false);
    expect(loadSystem(catalog)).toBeNull();
  });
});
