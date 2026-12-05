import { z } from "zod";

export const LINE_KEY_SEPARATOR = "::";

export const categoryIdSchema = z.enum(["cameras", "sensors", "accessories", "plan"]);

export const stepIconSchema = z.enum(["camera", "shield", "sensor", "grid"]);

/** Illustrations for products without a photo. */
export const artKindSchema = z.enum(["plan", "entry-sensor", "solar-panel"]);

const price = z.number().nonnegative();
const quantity = z.number().int().nonnegative();

export const variantSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  /** Photo of this specific variant; overrides the product's `image`. */
  image: z.string().optional(),
  /** Small thumbnail for the color chip; falls back to `image`. */
  swatch: z.string().optional(),
});

export const productSchema = z
  .object({
    id: z.string().min(1),
    category: categoryIdSchema,
    name: z.string().min(1),
    /** Overrides `name` in the review panel. */
    reviewName: z.string().optional(),
    description: z.string().optional(),
    /** Product page link; "#" until real pages exist. */
    learnMoreUrl: z.string().optional(),
    /** Product photo. Products without one use an illustrated `art` instead. */
    image: z.string().optional(),
    art: artKindSchema.optional(),
    price,
    compareAtPrice: price.optional(),
    badge: z.string().optional(),
    billing: z.enum(["once", "monthly"]).optional(),
    variants: z.array(variantSchema).min(1).optional(),
    minQuantity: quantity.optional(),
    maxQuantity: quantity.optional(),
  })
  .refine((p) => (p.minQuantity ?? 0) <= (p.maxQuantity ?? Infinity), {
    message: "minQuantity must not exceed maxQuantity",
    path: ["minQuantity"],
  })
  .refine((p) => p.image || p.art, {
    message: "A product needs an `image` or an `art` illustration",
    path: ["image"],
  });

export const stepSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  icon: stepIconSchema,
  nextLabel: z.string().min(1),
  /** "single" = radio-style (one product at a time, quantity 0 or 1). */
  selection: z.enum(["multiple", "single"]).optional(),
  productIds: z.array(z.string().min(1)).min(1),
});

export const categorySchema = z.object({ id: categoryIdSchema, label: z.string().min(1) });

export const pricedRowSchema = z.object({
  label: z.string().min(1),
  price,
  compareAtPrice: price.optional(),
});

/** Line key: `productId` or `productId::variantId`. */
export const lineKeySchema = z.string().min(1);

export const bundleStateSchema = z.object({
  openStepId: z.string().nullable(),
  quantities: z.record(lineKeySchema, quantity),
  activeVariants: z.record(z.string(), z.string()),
});

export const catalogSchema = z
  .object({
    categories: z.array(categorySchema).min(1),
    steps: z.array(stepSchema).min(1),
    products: z.array(productSchema).min(1),
    shipping: pricedRowSchema,
    financing: z.object({ termMonths: z.number().int().positive() }),
    guarantee: z.object({ title: z.string().min(1), body: z.string().min(1) }),
    initialState: bundleStateSchema,
  })
  .superRefine((catalog, ctx) => {
    // Shape alone can't catch broken references between sections of the JSON.
    const products = new Map(catalog.products.map((p) => [p.id, p]));
    const categoryIds = new Set(catalog.categories.map((c) => c.id));
    const stepIds = new Set(catalog.steps.map((s) => s.id));

    const issue = (message: string, path: PropertyKey[]) =>
      ctx.addIssue({ code: "custom", message, path });

    if (products.size !== catalog.products.length) issue("Product ids must be unique", ["products"]);

    catalog.products.forEach((p, i) => {
      if (!categoryIds.has(p.category)) issue(`Unknown category "${p.category}"`, ["products", i, "category"]);
    });

    catalog.steps.forEach((step, i) => {
      step.productIds.forEach((id, j) => {
        if (!products.has(id)) issue(`Unknown product "${id}"`, ["steps", i, "productIds", j]);
      });
    });

    const { openStepId, quantities, activeVariants } = catalog.initialState;
    if (openStepId !== null && !stepIds.has(openStepId)) {
      issue(`Unknown step "${openStepId}"`, ["initialState", "openStepId"]);
    }
    for (const key of Object.keys(quantities)) {
      const [productId, variantId] = key.split(LINE_KEY_SEPARATOR);
      const product = products.get(productId);
      const variantOk = variantId
        ? product?.variants?.some((v) => v.id === variantId)
        : !product?.variants;
      if (!product || !variantOk) issue(`Invalid line key "${key}"`, ["initialState", "quantities", key]);
    }
    for (const [productId, variantId] of Object.entries(activeVariants)) {
      if (!products.get(productId)?.variants?.some((v) => v.id === variantId)) {
        issue(`Invalid variant "${variantId}" for "${productId}"`, ["initialState", "activeVariants", productId]);
      }
    }
  });

/** What "Save my system for later" writes to localStorage. */
export const savedSystemSchema = z.object({
  version: z.literal(1),
  savedAt: z.iso.datetime(),
  quantities: z.record(lineKeySchema, quantity),
  activeVariants: z.record(z.string(), z.string()),
});
