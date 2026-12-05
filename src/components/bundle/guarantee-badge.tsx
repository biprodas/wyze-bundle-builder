import Image from "next/image";
import { cn } from "~/lib/utils";

export function GuaranteeBadge({ className }: { className?: string }) {
  return (
    <span className={cn("relative block", className)}>
      <Image
        src="/images/satisfaction-badge.png"
        alt="100% Wyze satisfaction guarantee. Try worry-free for 30 days."
        fill
        sizes="76px"
        className="object-contain"
      />
    </span>
  );
}
