import { z } from "zod";
import { catalogSchema, LINE_KEY_SEPARATOR } from "./schema";
import type { Catalog, LineKey, Product, Variant } from "./types";

/** Validates bundle data; throws listing every problem. */
export function parseCatalog(input: unknown): Catalog {
  const result = catalogSchema.safeParse(input);
  if (!result.success) {
    throw new Error(`Invalid src/data/bundle.json:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

export function getProduct(catalog: Catalog, id: string): Product {
  const product = catalog.products.find((p) => p.id === id);
  if (!product) throw new Error(`Unknown product "${id}"`);
  return product;
}

export function lineKey(productId: string, variantId?: string): LineKey {
  return variantId ? `${productId}${LINE_KEY_SEPARATOR}${variantId}` : productId;
}

export function parseLineKey(key: LineKey) {
  const [productId, variantId] = key.split(LINE_KEY_SEPARATOR);
  return { productId, variantId: variantId as string | undefined };
}

/** The card's active variant (undefined if the product has none). */
export function activeVariantId(product: Product, activeVariants: Record<string, string>) {
  if (!product.variants?.length) return undefined;
  const id = activeVariants[product.id];
  return product.variants.some((v) => v.id === id) ? id : product.variants[0].id;
}

/** Best available photo: the variant's own, else the product's. */
export function imageFor(product: Product, variant?: Variant) {
  return variant?.image ?? product.image;
}

export function clampQuantity(product: Product, quantity: number) {
  const min = product.minQuantity ?? 0;
  const max = product.maxQuantity ?? 99;
  return Math.min(max, Math.max(min, Math.round(quantity)));
}
