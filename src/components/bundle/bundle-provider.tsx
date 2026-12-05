"use client";

import { createContext, use, useEffect, useReducer, type Dispatch, type ReactNode } from "react";
import { createBundleReducer, type BundleAction } from "~/lib/bundle/state";
import { loadSystem } from "~/lib/bundle/storage";
import type { BundleState, Catalog } from "~/lib/bundle/types";

type BundleContextValue = { catalog: Catalog; state: BundleState; dispatch: Dispatch<BundleAction> };

const BundleContext = createContext<BundleContextValue | null>(null);

export function BundleProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  const [state, dispatch] = useReducer(createBundleReducer(catalog), catalog.initialState);

  // Restore after hydration so server and client markup match.
  useEffect(() => {
    const saved = loadSystem(catalog);
    if (saved) dispatch({ type: "restore", state: saved });
  }, [catalog]);

  return <BundleContext value={{ catalog, state, dispatch }}>{children}</BundleContext>;
}

export function useBundle() {
  const context = use(BundleContext);
  if (!context) throw new Error("useBundle must be used inside <BundleProvider>");
  return context;
}
