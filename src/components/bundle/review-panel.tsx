"use client";

import { useState } from "react";
import { imageFor } from "~/lib/bundle/catalog";
import { billingSuffix, formatPrice, formatPriceLabel } from "~/lib/bundle/format";
import { reviewGroups, totals, type ReviewLine } from "~/lib/bundle/state";
import { saveSystem } from "~/lib/bundle/storage";
import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { useBundle } from "./bundle-provider";
import { GuaranteeBadge } from "./guarantee-badge";
import { TruckIcon, WyzeShield } from "./icons";
import { ProductArt } from "./product-art";
import { QuantityStepper } from "./quantity-stepper";

export function ReviewPanel() {
  const { catalog, state } = useBundle();
  const [notice, setNotice] = useState<string | null>(null);
  const groups = reviewGroups(catalog, state);
  const { total, compareAtTotal, savings, monthly } = totals(catalog, groups);
  const { shipping, guarantee } = catalog;

  function handleSave() {
    setNotice(
      saveSystem(state)
        ? "Your system has been saved. It'll be here when you come back."
        : "We couldn't save your system in this browser.",
    );
  }

  function handleCheckout() {
    setNotice(`Thanks! Checkout for ${formatPrice(total)} isn't connected in this prototype.`);
  }

  return (
    <aside
      id="review"
      aria-labelledby="review-title"
      className={cn(
        "scroll-mt-4 bg-panel px-5 pt-[18px] pb-8 sm:rounded-[10px]",
        // Tablet: summary left, total and checkout right.
        "lg:max-xl:grid lg:max-xl:grid-cols-2 lg:max-xl:gap-x-14 lg:max-xl:px-12 lg:max-xl:pt-10 lg:max-xl:pb-6",
      )}
    >
      <div className="min-w-0">
        <p className="text-[12px] leading-4 tracking-[0.14em] font-medium text-eyebrow uppercase sm:text-[13px] lg:max-xl:hidden">
          Review
        </p>
        <h2 id="review-title" className="mt-[26px] lg:max-xl:mt-0 text-[24px] leading-8 font-semibold text-foreground sm:text-[26px] md:text-[28px] md:leading-[34px] xl:text-[22px] xl:leading-7">
          Your security system
        </h2>
        <p className="mt-1.5 border-b border-rule-soft pb-3 text-[15px] leading-[18px] font-medium tracking-[0.6px] text-muted-foreground md:text-[16px] md:leading-5 xl:text-[14px] xl:leading-[18px]">
          Review your personalized protection system designed to keep what matters most safe.
        </p>

        {groups.length === 0 && (
          <p className="border-b border-rule-soft py-6 text-center text-[15px] text-muted-foreground">
            Your system is empty. Add a camera to get started.
          </p>
        )}

        {groups.map((group) => (
          <section key={group.category} aria-label={group.label} className="border-b border-rule-soft pt-5 pb-1.5">
            <h3 className="text-[12px] leading-4 tracking-[0.02em] text-subhead uppercase">{group.label}</h3>
            <ul className="mt-2.5">
              {group.lines.map((line) =>
                group.category === "plan" ? (
                  <PlanLine key={line.key} line={line} />
                ) : (
                  <ProductLine key={line.key} line={line} />
                ),
              )}
            </ul>
          </section>
        ))}

        <div className="flex items-center gap-3 border-b border-transparent py-5">
          <Thumb>
            <TruckIcon className="size-[29px] text-success" />
          </Thumb>
          <span className="flex-1 text-[15px] font-medium text-foreground">{shipping.label}</span>
          <LinePrice price={shipping.price} compareAtPrice={shipping.compareAtPrice} />
        </div>
      </div>

      <div className="min-w-0">
        <div className="flex items-center justify-between gap-3 lg:max-xl:justify-start lg:max-xl:gap-6">
          <GuaranteeBadge className="size-[76px] shrink-0 lg:max-xl:size-[112px]" />
          <div className="hidden lg:max-xl:block">
            <p className="text-[18px] leading-6 font-semibold text-foreground">{guarantee.title}</p>
            <p className="mt-3 text-[16px] leading-5 font-medium tracking-[0.02em] text-foreground">{guarantee.body}</p>
          </div>
          <div className="flex flex-col items-end gap-1.5 lg:max-xl:hidden">
            <FinancingPill monthly={monthly} />
            <TotalPrice total={total} compareAtTotal={compareAtTotal} />
          </div>
        </div>
        <div className="mt-6 hidden items-center justify-between gap-3 lg:max-xl:flex">
          <FinancingPill monthly={monthly} />
          <TotalPrice total={total} compareAtTotal={compareAtTotal} />
        </div>

        {savings > 0 && (
          <p className="mt-4 text-center text-[13px] font-medium text-success">
            Congrats! You&apos;re saving {formatPrice(savings)} on your security bundle!
          </p>
        )}

        <Button
          type="button"
          variant="default"
          onClick={handleCheckout}
          disabled={groups.length === 0}
          className="mt-1.5 h-12 w-full rounded-[4px] text-[17px] font-semibold disabled:opacity-60"
        >
          Checkout
        </Button>

        <div className="mt-3 text-center">
          <Button
            type="button"
            variant="muted-link"
            size="inline"
            onClick={handleSave}
            className="text-[15px] font-normal"
          >
            Save my system for later
          </Button>
        </div>

        <p role="status" aria-live="polite" className="mt-2 min-h-5 text-center text-[13px] text-muted-foreground">
          {notice}
        </p>
      </div>
    </aside>
  );
}

function ProductLine({ line }: { line: ReviewLine }) {
  const { dispatch } = useBundle();
  const { product, variant } = line;
  const name = product.reviewName ?? product.name;
  const label = variant ? `${product.name} ${variant.label}` : product.name;

  return (
    <li className="flex items-center gap-3 py-[5px] sm:gap-4">
      <Thumb>
        <ProductArt art={product.art} image={imageFor(product, variant)} sizes="36px" className="size-9" />
      </Thumb>
      <span className="min-w-0 flex-1 text-[15px] leading-4 tracking-[0.01em] font-medium text-foreground lg:max-xl:text-[17px] lg:max-xl:leading-5">
        {name}
        {line.showVariant && variant && <span className="block text-[12px] text-muted-foreground">{variant.label}</span>}
      </span>
      <QuantityStepper
        size="sm"
        label={label}
        value={line.quantity}
        min={product.minQuantity}
        max={product.maxQuantity}
        onChange={(q) => dispatch({ type: "setQuantity", key: line.key, quantity: q })}
      />
      <LinePrice price={line.total} compareAtPrice={line.compareAtTotal} suffix={billingSuffix(product)} className="w-[66px] lg:max-xl:w-auto" />
    </li>
  );
}

function PlanLine({ line }: { line: ReviewLine }) {
  const [first, ...rest] = line.product.name.split(" ");
  return (
    <li className="flex items-center gap-1.5 py-1">
      <WyzeShield className="h-6 w-5 shrink-0" />
      <span className="flex-1 text-[19px] leading-6 font-bold">
        <span className="text-foreground">{first}</span> <span className="text-primary">{rest.join(" ")}</span>
      </span>
      <LinePrice price={line.total} compareAtPrice={line.compareAtTotal} suffix={billingSuffix(line.product)} />
    </li>
  );
}

function FinancingPill({ monthly }: { monthly: number }) {
  return (
    <span className="rounded-[2px] bg-primary px-2 py-0.5 text-[12px] leading-4 tracking-[-0.01em] text-white">
      as low as {formatPrice(monthly)}/mo
    </span>
  );
}

function TotalPrice({ total, compareAtTotal }: { total: number; compareAtTotal: number }) {
  return (
    <p className="flex items-baseline gap-2.5">
      {compareAtTotal > total && (
        <s className="text-[19px] font-medium text-muted-foreground">
          <span className="sr-only">Was </span>
          {formatPrice(compareAtTotal)}
        </s>
      )}
      <span className="text-[26px] leading-8 font-bold tracking-[-0.01em] text-primary">
        <span className="sr-only">Total </span>
        {formatPrice(total)}
      </span>
    </p>
  );
}

function Thumb({ children }: { children: React.ReactNode }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-[4px] bg-white">{children}</span>
  );
}

function LinePrice({
  price,
  compareAtPrice,
  suffix = "",
  className,
}: {
  price: number;
  compareAtPrice?: number;
  suffix?: string;
  className?: string;
}) {
  const showCompare = compareAtPrice !== undefined && compareAtPrice > price;
  return (
    <p
      className={cn(
        "flex shrink-0 flex-col items-end text-[15px] leading-4 tracking-[-0.01em]",
        "lg:max-xl:flex-row lg:max-xl:items-baseline lg:max-xl:gap-3 lg:max-xl:text-[16px]",
        className,
      )}
    >
      {showCompare && (
        <s className="text-muted-foreground">
          <span className="sr-only">Was </span>
          {formatPrice(compareAtPrice)}
          {suffix}
        </s>
      )}
      <span className="font-semibold text-primary">
        {formatPriceLabel(price, suffix)}
      </span>
    </p>
  );
}
