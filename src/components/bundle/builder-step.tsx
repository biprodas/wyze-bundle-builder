"use client";

import { getProduct } from "~/lib/bundle/catalog";
import { selectedCount } from "~/lib/bundle/state";
import type { Step } from "~/lib/bundle/types";
import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { useBundle } from "./bundle-provider";
import { Caret, StepGlyph } from "./icons";
import { ProductCard } from "./product-card";

/** Matches `duration-300`. */
const TRANSITION_MS = 300;
/** Extra time in case the transition ends late. */
const SETTLE_MS = 40;
/** Matches `scroll-mt-4`. */
const SCROLL_MARGIN = 16;

/** Eases `el`'s top from `from` to `to` (viewport px), re-measuring each frame while steps animate. */
function followScroll(el: HTMLElement, from: number, to: number) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = performance.now();
  const frame = (now: number) => {
    const t = Math.min(1, (now - start) / TRANSITION_MS);
    const eased = reduceMotion ? 1 : 1 - (1 - t) ** 3;
    const want = from + (to - from) * eased;
    const delta = el.getBoundingClientRect().top - want;
    if (Math.abs(delta) >= 0.5) window.scrollBy({ top: delta, behavior: "instant" });
    if (now - start < TRANSITION_MS + SETTLE_MS) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

type BuilderStepProps = {
  step: Step;
  index: number;
  total: number;
  /** Element id to scroll to when "Next" is pressed. */
  nextTargetId: string;
  nextStepId: string | null;
};

export function BuilderStep({ step, index, total, nextTargetId, nextStepId }: BuilderStepProps) {
  const { catalog, state, dispatch } = useBundle();
  const open = state.openStepId === step.id;
  const count = selectedCount(catalog, state, step);
  const sectionId = `step-${step.id}`;
  const headerId = `step-${step.id}-header`;
  const panelId = `step-${step.id}-panel`;

  function toggle() {
    const section = document.getElementById(sectionId);
    const top = section?.getBoundingClientRect().top ?? 0;
    dispatch({ type: "toggleStep", stepId: step.id });
    // Keep the clicked header still while the step above it collapses.
    if (section) followScroll(section, top, top);
  }

  function goNext() {
    const target = document.getElementById(nextTargetId);
    const top = target?.getBoundingClientRect().top ?? 0;
    dispatch({ type: "openStep", stepId: nextStepId });
    if (target) followScroll(target, top, SCROLL_MARGIN);
  }

  return (
    <section
      id={sectionId}
      className={cn(
        "scroll-mt-4 transition-colors duration-300 sm:rounded-[10px]",
        open ? "bg-panel" : "bg-transparent",
      )}
    >
      <p className="border-b border-rule px-4 pt-2.5 pb-1.5 text-[11px] leading-4 tracking-[0.14em] text-foreground uppercase sm:px-3.5 sm:pt-[18px] sm:pb-2 sm:text-[13px]">
        Step {index + 1} of {total}
      </p>

      <h2
        className={cn(
          "border-b transition-colors duration-300",
          open ? "border-transparent" : "border-rule",
        )}
      >
        <button
          type="button"
          id={headerId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
          className={cn(
            "group flex w-full items-center gap-2.5 px-4 text-left sm:px-3.5",
            "transition-[padding] duration-300 ease-out motion-reduce:transition-none",
            "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
            open ? "pt-4 pb-3 sm:pt-5 sm:pb-4" : "py-4 sm:py-[22px]",
          )}
        >
          <StepGlyph icon={step.icon} className="size-6 shrink-0 text-muted-foreground sm:size-[26px]" />
          <span className="flex-1 text-[18px] leading-6 font-semibold text-obsidian md:text-[28px] md:leading-[34px] xl:text-[22px] xl:leading-7">
            {step.title}
          </span>
          <span className="flex items-center gap-1.5 text-[15px] whitespace-nowrap text-primary">
            {/* Phones show the count on collapsed steps too. */}
            <span className={cn(!open && "md:hidden")}>{count} selected</span>
            <Caret
              direction="up"
              className={cn(
                "h-2 w-2.5 transition-transform duration-300 motion-reduce:transition-none",
                !open && "rotate-180",
              )}
            />
          </span>
        </button>
      </h2>

      <div
        id={panelId}
        role="region"
        aria-labelledby={headerId}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div className="px-4 pb-5 sm:px-3.5 sm:pb-[18px]">
            {/* Tablet: up to 4 per row (md), 5 (lg). */}
            <div
              style={
                {
                  "--cols-md": Math.min(step.productIds.length, 4),
                  "--cols-lg": Math.min(step.productIds.length, 5),
                } as React.CSSProperties
              }
              className="grid gap-4 sm:grid-cols-2 md:max-xl:grid-cols-[repeat(var(--cols-md),minmax(0,1fr))] md:max-xl:gap-3 lg:max-xl:grid-cols-[repeat(var(--cols-lg),minmax(0,1fr))]"
            >
              {step.productIds.map((id) => (
                <ProductCard
                  key={id}
                  step={step}
                  product={getProduct(catalog, id)}
                  className="sm:max-md:odd:last:col-span-2 sm:max-md:odd:last:w-[calc(50%-0.5rem)] sm:max-md:odd:last:justify-self-center xl:odd:last:col-span-2 xl:odd:last:w-[calc(50%-0.5rem)] xl:odd:last:justify-self-center"
                />
              ))}
            </div>

            <div className="mt-4 flex justify-center">
              <Button
                type="button"
                variant="primary-outline"
                onClick={goNext}
                className="h-[39px] min-w-[242px] rounded-[6px] px-6 text-[18px] font-semibold"
              >
                {step.nextLabel}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
