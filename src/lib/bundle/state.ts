import { activeVariantId, clampQuantity, getProduct, lineKey, parseLineKey } from "./catalog";
import type { BundleState, Catalog, CategoryId, LineKey, Product, Step, Variant } from "./types";

export type BundleAction =
  | { type: "setQuantity"; key: LineKey; quantity: number }
  | { type: "selectVariant"; productId: string; variantId: string }
  | { type: "selectPlan"; stepId: string; productId: string }
  | { type: "toggleStep"; stepId: string }
  | { type: "openStep"; stepId: string | null }
  | { type: "restore"; state: BundleState };

/** Reducer bound to a catalog (product limits, plan steps). */
export function createBundleReducer(catalog: Catalog) {
  return function bundleReducer(state: BundleState, action: BundleAction): BundleState {
    switch (action.type) {
      case "setQuantity": {
        const product = getProduct(catalog, parseLineKey(action.key).productId);
        const quantity = clampQuantity(product, action.quantity);
        if ((state.quantities[action.key] ?? 0) === quantity) return state;
        return { ...state, quantities: { ...state.quantities, [action.key]: quantity } };
      }
      case "selectVariant":
        return {
          ...state,
          activeVariants: { ...state.activeVariants, [action.productId]: action.variantId },
        };
      case "selectPlan": {
        const step = catalog.steps.find((s) => s.id === action.stepId);
        if (!step) return state;
        const isSelected = (state.quantities[action.productId] ?? 0) > 0;
        const quantities = { ...state.quantities };
        for (const id of step.productIds) quantities[id] = 0;
        if (!isSelected) quantities[action.productId] = 1;
        return { ...state, quantities };
      }
      case "toggleStep":
        return { ...state, openStepId: state.openStepId === action.stepId ? null : action.stepId };
      case "openStep":
        return { ...state, openStepId: action.stepId };
      case "restore":
        return action.state;
    }
  };
}

export function quantityOf(state: BundleState, key: LineKey) {
  return state.quantities[key] ?? 0;
}

/** Total quantity of a product across all of its variants. */
export function productQuantity(state: BundleState, product: Product) {
  if (!product.variants?.length) return quantityOf(state, product.id);
  return product.variants.reduce((sum, v) => sum + quantityOf(state, lineKey(product.id, v.id)), 0);
}

/** Distinct products chosen in a step (variants of one product count once). */
export function selectedCount(catalog: Catalog, state: BundleState, step: Step) {
  return step.productIds.filter((id) => productQuantity(state, getProduct(catalog, id)) > 0).length;
}

export function cardLineKey(state: BundleState, product: Product) {
  return lineKey(product.id, activeVariantId(product, state.activeVariants));
}

export type ReviewLine = {
  key: LineKey;
  product: Product;
  variant?: Variant;
  quantity: number;
  total: number;
  compareAtTotal?: number;
  /** True when several variants of the same product are in the summary. */
  showVariant: boolean;
};

export type ReviewGroup = { category: CategoryId; label: string; lines: ReviewLine[] };

export function reviewGroups(catalog: Catalog, state: BundleState): ReviewGroup[] {
  return catalog.categories
    .map((category) => {
      const lines: ReviewLine[] = [];
      for (const product of catalog.products) {
        if (product.category !== category.id) continue;
        const entries = product.variants?.length
          ? product.variants.map((v) => ({ variant: v as Variant | undefined, key: lineKey(product.id, v.id) }))
          : [{ variant: undefined, key: product.id }];
        const chosen = entries.filter((e) => quantityOf(state, e.key) > 0);
        for (const { variant, key } of chosen) {
          const quantity = quantityOf(state, key);
          lines.push({
            key,
            product,
            variant,
            quantity,
            total: product.price * quantity,
            compareAtTotal:
              product.compareAtPrice && product.compareAtPrice > product.price
                ? product.compareAtPrice * quantity
                : undefined,
            showVariant: chosen.length > 1,
          });
        }
      }
      return { category: category.id, label: category.label, lines };
    })
    .filter((group) => group.lines.length > 0);
}

export function totals(catalog: Catalog, groups: ReviewGroup[]) {
  const lines = groups.flatMap((g) => g.lines);
  const shipping = catalog.shipping.price;
  const total = round(lines.reduce((sum, l) => sum + l.total, 0) + shipping);
  const compareAtTotal = round(
    lines.reduce((sum, l) => sum + (l.compareAtTotal ?? l.total), 0) + shipping,
  );
  return {
    total,
    compareAtTotal,
    savings: round(compareAtTotal - total),
    monthly: round(total / catalog.financing.termMonths),
  };
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}
