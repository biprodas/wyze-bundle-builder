import type { z } from "zod";
import type {
  artKindSchema,
  bundleStateSchema,
  catalogSchema,
  categoryIdSchema,
  categorySchema,
  lineKeySchema,
  pricedRowSchema,
  productSchema,
  savedSystemSchema,
  stepIconSchema,
  stepSchema,
  variantSchema,
} from "./schema";

// Derived from the Zod schemas so types and runtime checks can't drift.
export type CategoryId = z.infer<typeof categoryIdSchema>;
export type StepIcon = z.infer<typeof stepIconSchema>;
export type ArtKind = z.infer<typeof artKindSchema>;
export type Variant = z.infer<typeof variantSchema>;
export type Product = z.infer<typeof productSchema>;
export type Step = z.infer<typeof stepSchema>;
export type Category = z.infer<typeof categorySchema>;
export type PricedRow = z.infer<typeof pricedRowSchema>;
export type LineKey = z.infer<typeof lineKeySchema>;
export type BundleState = z.infer<typeof bundleStateSchema>;
export type Catalog = z.infer<typeof catalogSchema>;
export type SavedSystem = z.infer<typeof savedSystemSchema>;
