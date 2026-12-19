// The product photo "flies" from the clicked card into the ficha header: for that one
// navigation both share a view-transition-name, and <html data-vt-product> switches the
// page change to the circle reveal (both styled in globals.css). Names are set on click,
// never ahead of time, because a name may exist only once per page and the home catalog
// briefly shows two copies of a card while switching tabs.

import type { MouseEvent } from "react";

const NAME = "product-photo";
let pending: string | null = null;

function name(el: HTMLElement) {
  el.style.viewTransitionName = NAME;
  el.dataset.photoMorph = "";
}

function unname(el: HTMLElement) {
  el.style.viewTransitionName = "";
  delete el.dataset.photoMorph;
}

/** On a card link click: its photo tile takes the name (plain left clicks only; new tabs don't navigate here). */
export function markPhotoMorph(e: MouseEvent, tile: HTMLElement | null, productId: string) {
  if (!tile || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  // Free the name first, e.g. from the current ficha's photo when a related product is clicked.
  document.querySelectorAll<HTMLElement>("[data-photo-morph]").forEach(unname);
  name(tile);
  pending = productId;
  document.documentElement.dataset.vtProduct = ""; // PageTransition.tsx clears it on the next click
}

/** From the ficha header's layout effect, inside the transition: takes the name if its card was just clicked. */
export function takePhotoMorph(el: HTMLElement, productId: string) {
  if (pending !== productId) return;
  pending = null;
  name(el);
  // The transition takes ~0.5 s; then free the name for the next navigation.
  setTimeout(() => unname(el), 1000);
}
