"use client";

import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";
import { useAnnounce } from "./announcer";

type QuantityStepperProps = {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  /** Item name, e.g. "Wyze Cam v4 White". */
  label: string;
  size?: "md" | "sm";
  className?: string;
};

export function QuantityStepper({
  value,
  min = 0,
  max = 99,
  onChange,
  label,
  size = "md",
  className,
}: QuantityStepperProps) {
  const announce = useAnnounce();
  const canDecrement = value > min;
  const canIncrement = value < max;

  function change(next: number) {
    onChange(next);
    // Shared announcer, since the count shows in two places.
    announce(`${label}, quantity ${next}`);
  }

  return (
    <div
      role="group"
      aria-label={`${label} quantity`}
      className={cn("inline-flex items-center", size === "md" ? "gap-2" : "gap-2.5", className)}
    >
      <StepButton
        disabled={!canDecrement}
        onClick={() => change(value - 1)}
        aria-label={`Decrease ${label} quantity`}
        size={size}
        variant={size === "md" ? "card" : "review"}
      >
        <MinusIcon />
      </StepButton>
      <span
        className={cn(
          "text-center font-medium tabular-nums text-foreground",
          size === "md" ? "min-w-5 text-[18px]" : "min-w-4 text-[15px]",
        )}
      >
        {value}
      </span>
      <StepButton
        disabled={!canIncrement}
        onClick={() => change(value + 1)}
        aria-label={`Increase ${label} quantity`}
        size={size}
        variant={size === "md" ? "card" : "review"}
      >
        <PlusIcon />
      </StepButton>
    </div>
  );
}

function StepButton({
  size,
  variant,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size" | "variant" | "className"> & {
  size: "md" | "sm";
  variant: "card" | "review";
}) {
  return (
    <Button
      type="button"
      size="icon"
      variant={variant === "card" ? "stepper" : "stepper-subtle"}
      className={size === "md" ? "size-5" : "size-[19px]"}
      {...props}
    />
  );
}

function MinusIcon() {
  return (
    <svg viewBox="0 0 10 10" className="size-2.5" aria-hidden="true">
      <path d="M1.5 5h7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 10 10" className="size-2.5" aria-hidden="true">
      <path d="M1.5 5h7M5 1.5v7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
