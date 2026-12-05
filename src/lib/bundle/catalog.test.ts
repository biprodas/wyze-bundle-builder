import { describe, expect, it } from "vitest";
import data from "~/data/bundle.json";
import { parseCatalog } from "./catalog";

const copy = () => structuredClone(data) as typeof data;

describe("bundle data validation", () => {
  it("accepts the shipped bundle.json", () => {
    const catalog = parseCatalog(data);
    expect(catalog.steps).toHaveLength(4);
    expect(catalog.initialState.openStepId).toBe("cameras");
  });

  it("rejects a step that points at a missing product", () => {
    const broken = copy();
    broken.steps[0].productIds.push("no-such-product");
    expect(() => parseCatalog(broken)).toThrow(/Unknown product "no-such-product"/);
  });

  it("rejects a product with neither a photo nor an illustration", () => {
    const broken = copy();
    const entry = broken.products.find((p) => p.id === "wyze-sense-entry-sensor")! as Record<string, unknown>;
    delete entry.art;
    expect(() => parseCatalog(broken)).toThrow(/needs an `image` or an `art`/);
  });

  it("rejects a seeded line for a variant that doesn't exist", () => {
    const broken = copy();
    (broken.initialState.quantities as Record<string, number>)["wyze-cam-v4::purple"] = 1;
    expect(() => parseCatalog(broken)).toThrow(/Invalid line key "wyze-cam-v4::purple"/);
  });
});
