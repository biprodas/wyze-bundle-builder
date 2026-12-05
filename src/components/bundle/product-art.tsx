import Image from "next/image";
import { useId } from "react";
import type { ArtKind } from "~/lib/bundle/types";
import { cn } from "~/lib/utils";
import { PlanShieldShapes } from "./icons";

type ProductArtProps = {
  art?: ArtKind;
  image?: string;
  alt?: string;
  className?: string;
  /** `next/image` sizes hint. */
  sizes?: string;
};

/** Product photo, or an illustration (`art`) for products without one. */
export function ProductArt({ art, image, alt = "", className, sizes = "100px" }: ProductArtProps) {
  const gradientId = `g-${useId().replace(/:/g, "")}`;

  if (image) {
    return (
      <span className={cn("relative block", className)}>
        <Image src={image} alt={alt} fill sizes={sizes} className="object-contain" />
      </span>
    );
  }
  if (!art) return null;

  return (
    <svg
      viewBox="0 0 100 100"
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={className}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f7f7f8" />
          <stop offset="100%" stopColor="#dfe0e3" />
        </linearGradient>
      </defs>
      <Shapes art={art} fill={`url(#${gradientId})`} />
    </svg>
  );
}

function Shapes({ art, fill }: { art: ArtKind; fill: string }) {
  switch (art) {
    case "plan":
      return (
        // Scale the 20×24 shield to the 100×100 box.
        <g transform="translate(15 8) scale(3.5)">
          <PlanShieldShapes />
        </g>
      );
    case "entry-sensor":
      return (
        <>
          <ellipse cx="50" cy="86" rx="30" ry="4" fill="#000" opacity="0.07" />
          <rect x="16" y="22" width="40" height="60" rx="8" fill={fill} stroke="#c9cbd0" strokeWidth="0.8" />
          <rect x="62" y="22" width="20" height="60" rx="6" fill={fill} stroke="#c9cbd0" strokeWidth="0.8" />
          <circle cx="36" cy="36" r="2" fill="#9be15d" />
        </>
      );
    case "solar-panel":
      return (
        <>
          <ellipse cx="50" cy="90" rx="22" ry="3" fill="#000" opacity="0.08" />
          <rect x="46" y="60" width="8" height="28" fill="#2c2c2f" />
          <rect x="14" y="14" width="72" height="50" rx="3" fill="#1d2a4d" stroke="#0e1530" strokeWidth="1" />
          <path d="M14 30 H86 M14 47 H86 M32 14 V64 M50 14 V64 M68 14 V64" stroke="#3a4f86" strokeWidth="1" />
        </>
      );
  }
}
