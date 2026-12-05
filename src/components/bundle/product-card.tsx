"use client";

import { activeVariantId, imageFor } from "~/lib/bundle/catalog";
import { billingSuffix, formatPrice, formatPriceLabel } from "~/lib/bundle/format";
import { cardLineKey, productQuantity, quantityOf } from "~/lib/bundle/state";
import type { Product, Step } from "~/lib/bundle/types";
import { cn } from "~/lib/utils";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { useBundle } from "./bundle-provider";
import { ProductArt } from "./product-art";
import { QuantityStepper } from "./quantity-stepper";
import { VariantSelector } from "./variant-selector";

type ProductCardProps = { product: Product; step: Step; className?: string };

export function ProductCard({ product, step, className }: ProductCardProps) {
  const { state, dispatch } = useBundle();
  const variantId = activeVariantId(product, state.activeVariants);
  const variant = product.variants?.find((v) => v.id === variantId);
  const key = cardLineKey(state, product);
  const quantity = quantityOf(state, key);
  const isSingleSelect = step.selection === "single";
  // Any variant counts, matching "N selected".
  const selected = productQuantity(state, product) > 0;
  const suffix = billingSuffix(product);
  const hasCompare = product.compareAtPrice !== undefined && product.compareAtPrice > product.price;
  const titleId = `${product.id}-title`;

  return (
    <article
      aria-labelledby={titleId}
      data-selected={selected || undefined}
      className={cn(
        "relative flex gap-3 rounded-[10px] border-2 bg-white py-2.5 pr-3 pl-2.5 transition-colors sm:gap-3.5",
        // Tablet: image on top.
        "md:max-xl:flex-col md:max-xl:gap-2 md:max-xl:px-3 md:max-xl:pb-3",
        selected ? "border-primary-soft" : "border-transparent",
        className,
      )}
    >
      {product.badge && (
        <Badge variant="discount" className="absolute top-2.5 left-2.5 z-10">
          {product.badge}
        </Badge>
      )}

      <div className="flex w-[88px] shrink-0 items-center justify-center pt-6 sm:w-[104px] sm:pt-3 md:max-xl:w-full md:max-xl:pt-5">
        <ProductArt
          art={product.art}
          image={imageFor(product, variant)}
          alt={variant ? `${product.name} in ${variant.label}` : product.name}
          className="aspect-square w-full max-w-[100px] md:max-xl:max-w-[112px]"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <h3 id={titleId} className="text-[18px] leading-6 font-semibold tracking-[0.01em] text-foreground xl:text-[16px] xl:leading-5">
          {product.name}
        </h3>
        {product.description && (
          <p className="mt-1.5 text-[13px] leading-4 font-medium tracking-[0.03em] text-muted-foreground md:max-xl:text-[14px] md:max-xl:leading-[18px]">
            {product.description}{" "}
            {product.learnMoreUrl && (
              <a
                href={product.learnMoreUrl}
                // "#" is a placeholder; don't jump to the top.
                onClick={(event) => product.learnMoreUrl === "#" && event.preventDefault()}
                className="text-link underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Learn More<span className="sr-only"> about {product.name}</span>
              </a>
            )}
          </p>
        )}

        {product.variants && (
          <div className="mt-2.5">
            <VariantSelector
              product={product}
              value={variantId}
              onChange={(id) => dispatch({ type: "selectVariant", productId: product.id, variantId: id })}
            />
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-1.5 md:max-xl:flex-wrap md:max-xl:items-center md:max-xl:gap-x-2 md:max-xl:gap-y-1">
          {isSingleSelect ? (
            <Button
              type="button"
              variant={selected ? "default" : "primary-outline"}
              aria-pressed={selected}
              onClick={() => dispatch({ type: "selectPlan", stepId: step.id, productId: product.id })}
              className={cn(
                "rounded-[5px] border-primary px-4 text-[14px]",
                !selected && "bg-white hover:bg-primary-tint",
              )}
            >
              {selected ? "Selected" : "Select plan"}
            </Button>
          ) : (
            <QuantityStepper
              className="ml-2.5 md:max-xl:ml-0"
              label={variant ? `${product.name} ${variant.label}` : product.name}
              value={quantity}
              min={product.minQuantity}
              max={product.maxQuantity}
              onChange={(q) => dispatch({ type: "setQuantity", key, quantity: q })}
            />
          )}

          <p className="ml-auto flex flex-col items-end text-[17px] leading-[22px] tracking-[0.01em] md:max-xl:flex-row md:max-xl:items-baseline md:max-xl:gap-1.5 md:max-xl:text-[15px]">
            {hasCompare && (
              <s className="text-danger">
                <span className="sr-only">Was </span>
                {formatPrice(product.compareAtPrice!)}
                {suffix}
              </s>
            )}
            <span className="text-ink-soft">
              {hasCompare && <span className="sr-only">Now </span>}
              {formatPriceLabel(product.price, suffix)}
            </span>
          </p>
        </div>
      </div>
    </article>
  );
}
