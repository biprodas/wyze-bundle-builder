"use client";

import type { Catalog } from "~/lib/bundle/types";
import { AnnouncerProvider } from "./announcer";
import { BuilderStep } from "./builder-step";
import { BundleProvider } from "./bundle-provider";
import { ReviewPanel } from "./review-panel";

export function BundleBuilder({ catalog }: { catalog: Catalog }) {
  const { steps } = catalog;

  return (
    <BundleProvider catalog={catalog}>
      <AnnouncerProvider>
        <div className="mx-auto grid w-full max-w-[1196px] gap-0 pt-4 sm:gap-6 sm:px-6 sm:py-6 xl:grid-cols-[minmax(0,1fr)_400px] lg:py-[50px] xl:gap-7 xl:px-0">
          <div className="min-w-0">
            <p className="px-4 pt-2 pb-5 text-center text-[32px] leading-9 font-bold text-obsidian sm:hidden">
              Let&apos;s get started!
            </p>
            {steps.map((step, index) => {
              const next = steps[index + 1];
              return (
                <BuilderStep
                  key={step.id}
                  step={step}
                  index={index}
                  total={steps.length}
                  nextStepId={next?.id ?? null}
                  nextTargetId={next ? `step-${next.id}` : "review"}
                />
              );
            })}
          </div>
          <div className="xl:self-start xl:[@media(min-height:940px)]:sticky xl:[@media(min-height:940px)]:top-6">
            <ReviewPanel />
          </div>
        </div>
      </AnnouncerProvider>
    </BundleProvider>
  );
}
