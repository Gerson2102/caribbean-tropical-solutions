/// <reference types="react/canary" />
"use client";

import { ViewTransition, useEffect, type ReactNode } from "react";

// Wraps each page's <main>. On a client navigation (next/link, with experimental.viewTransition
// in next.config.ts) the old page leaves and the new one arrives: .page-exit / .page-enter in
// globals.css. default="none": state changes inside a page don't trigger a transition.
export default function PageTransition({ children }: { children: ReactNode }) {
  // A product opens as a circle growing from the click (--vt-x/--vt-y/--vt-r in globals.css).
  // Keyboard activations (detail 0) have no point, so they fall back to the center. This runs
  // first (capture), so a card's own handler can then mark the click as a product's.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      delete document.documentElement.dataset.vtProduct;
      const s = document.documentElement.style;
      if (e.detail === 0) {
        ["--vt-x", "--vt-y", "--vt-r"].forEach((p) => s.removeProperty(p));
        return;
      }
      const { clientX: x, clientY: y } = e;
      // Radius to the farthest corner, so the circle covers the screen exactly as it ends.
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      s.setProperty("--vt-x", `${x}px`);
      s.setProperty("--vt-y", `${y}px`);
      s.setProperty("--vt-r", `${Math.ceil(r)}px`);
    };
    document.addEventListener("click", onClick, { capture: true, passive: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
