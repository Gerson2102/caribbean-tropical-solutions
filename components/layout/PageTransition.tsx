/// <reference types="react/canary" />
import { ViewTransition, type ReactNode } from "react";

// Wraps each page's <main>. On a client navigation (next/link, with experimental.viewTransition
// in next.config.ts) the old page leaves and the new one arrives: .page-exit / .page-enter in
// globals.css. default="none": state changes inside a page don't trigger a transition.
export default function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
