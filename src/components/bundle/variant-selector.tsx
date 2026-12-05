import type { KeyboardEvent } from "react";
import type { Product } from "~/lib/bundle/types";
import { imageFor } from "~/lib/bundle/catalog";
import { cn } from "~/lib/utils";
import { ProductArt } from "./product-art";

type VariantSelectorProps = {
  product: Product;
  value: string | undefined;
  onChange: (variantId: string) => void;
};

const STEP_KEYS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** ARIA radio group: one Tab stop; arrows, Home and End move the selection. */
export function VariantSelector({ product, value, onChange }: VariantSelectorProps) {
  const variants = product.variants;
  if (!variants?.length) return null;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    if (Object.hasOwn(STEP_KEYS, event.key)) next = (index + STEP_KEYS[event.key] + variants.length) % variants.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = variants.length - 1;
    else return;

    event.preventDefault();
    onChange(variants[next].id);
    const radios = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    radios?.[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={`${product.name} color`} className="flex flex-wrap gap-1.5 md:max-xl:gap-1">
      {variants.map((variant, index) => {
        const checked = variant.id === value;
        return (
          <button
            key={variant.id}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => onChange(variant.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "inline-flex h-[26px] items-center gap-1 rounded-[3px] border bg-white pr-2 pl-1 text-[12px] tracking-[0.02em] text-foreground transition-colors",
              // Compact on tablet so three chips fit.
              "md:max-xl:h-6 md:max-xl:gap-0.5 md:max-xl:pr-1.5 md:max-xl:pl-0.5 md:max-xl:text-[11px] md:max-xl:tracking-normal",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              checked ? "border-chip-active bg-chip-active-bg" : "border-border hover:border-line-strong",
            )}
          >
            <ProductArt image={variant.swatch ?? imageFor(product, variant)} sizes="18px" className="size-[18px] md:max-xl:size-4" />
            {variant.label}
          </button>
        );
      })}
    </div>
  );
}
