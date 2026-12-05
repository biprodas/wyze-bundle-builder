"use client";

import { createContext, use, useState, type ReactNode } from "react";

const AnnounceContext = createContext<(message: string) => void>(() => {});

/** One shared live region, so a quantity shown in two places is announced once. */
export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");

  function announce(next: string) {
    // Clear first so a repeated message is read again.
    setMessage("");
    requestAnimationFrame(() => setMessage(next));
  }

  return (
    <AnnounceContext value={announce}>
      {children}
      <div role="status" aria-live="polite" className="sr-only">
        {message}
      </div>
    </AnnounceContext>
  );
}

export function useAnnounce() {
  return use(AnnounceContext);
}
