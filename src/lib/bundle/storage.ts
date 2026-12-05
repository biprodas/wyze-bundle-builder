import { clampQuantity, getProduct, parseLineKey } from "./catalog";
import { savedSystemSchema } from "./schema";
import type { BundleState, Catalog, SavedSystem } from "./types";

const STORAGE_KEY = "wyze-bundle-builder:v1";

export function saveSystem(state: BundleState): boolean {
  const payload: SavedSystem = {
    version: 1,
    savedAt: new Date().toISOString(),
    quantities: state.quantities,
    activeVariants: state.activeVariants,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/** Reads a saved system, dropping anything malformed or no longer in the catalog. */
export function loadSystem(catalog: Catalog): BundleState | null {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }

  const result = savedSystemSchema.safeParse(json);
  if (!result.success) return null;
  const saved = result.data;

  const known = new Set(catalog.products.map((p) => p.id));

  const quantities: BundleState["quantities"] = {};
  for (const [key, value] of Object.entries(saved.quantities)) {
    const { productId, variantId } = parseLineKey(key);
    if (!known.has(productId)) continue;
    const product = getProduct(catalog, productId);
    const variantOk = variantId
      ? product.variants?.some((v) => v.id === variantId)
      : !product.variants;
    if (variantOk) quantities[key] = clampQuantity(product, value);
  }

  const activeVariants: BundleState["activeVariants"] = {};
  for (const [productId, variantId] of Object.entries(saved.activeVariants)) {
    if (known.has(productId)) activeVariants[productId] = variantId;
  }

  return { openStepId: catalog.initialState.openStepId, quantities, activeVariants };
}
