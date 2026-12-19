"use client";

// Product photos in the ficha header: a native scroll-snap track (swipe on phones,
// keyboard-scrollable), with arrows, one dot per photo and a polite "Foto 2 de 3"
// announcement once scrolling settles. A single photo renders as a plain tile.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { takePhotoMorph } from "@/lib/photo-morph";

const tile =
  "spec-hero-img relative mx-auto aspect-square w-full max-w-[280px] overflow-hidden rounded-[1.25rem] bg-offwhite lg:max-w-[360px]";
const photo = "object-contain p-8 mix-blend-multiply";
const sizes = "(min-width: 1024px) 360px, 280px";

export default function FichaGallery({ id, images, alt, name }: { id: string; images: string[]; alt: string; name: string }) {
  const tileRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const widthRef = useRef(0); // slide width, cached by ResizeObserver (no layout reads while scrolling)
  const pendingRef = useRef<number | null>(null); // slide a button is scrolling to
  const settledRef = useRef(0);
  const [current, setCurrent] = useState(0);
  const [status, setStatus] = useState("");
  const count = images.length;

  // Arriving from a product card: this tile is where its photo lands (lib/photo-morph.ts).
  // A layout effect runs before the browser snapshots the new page.
  useLayoutEffect(() => {
    if (tileRef.current) takePhotoMorph(tileRef.current, id);
  }, [id]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || count < 2) return;
    const nearest = () => Math.round(track.scrollLeft / (widthRef.current || 1));
    const ro = new ResizeObserver(([entry]) => {
      widthRef.current = entry.contentRect.width;
    });
    ro.observe(track);

    // Dots follow a swipe live (one update per frame); while a button's scroll is in
    // flight they already show its target, so the listener stays out of the way.
    let frame = 0;
    const onScroll = () => {
      if (pendingRef.current !== null || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setCurrent(nearest());
      });
    };
    const onSettle = () => {
      pendingRef.current = null;
      const i = nearest();
      setCurrent(i);
      if (i !== settledRef.current) {
        settledRef.current = i;
        setStatus(`Foto ${i + 1} de ${count}`);
      }
    };
    // Settled = a short pause after the last scroll event. Not scrollend: Chrome didn't fire
    // it on this element for button-driven scrolls, which left the announcement silent.
    let timer = 0;
    const settle = () => {
      clearTimeout(timer);
      timer = window.setTimeout(onSettle, 150);
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("scroll", settle, { passive: true });
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scroll", settle);
    };
  }, [count]);

  if (count < 2) {
    return (
      <div ref={tileRef} className={tile}>
        <Image src={images[0]} alt={alt} fill priority sizes={sizes} className={photo} />
      </div>
    );
  }

  // Loops: next on the last photo goes back to the first. `current` is set to the target
  // on click, so quick repeated clicks build on where the track is heading.
  const go = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const target = (i + count) % count;
    setCurrent(target);
    if (target === Math.round(track.scrollLeft / (widthRef.current || 1))) return;
    pendingRef.current = target;
    track.scrollTo({ left: target * widthRef.current }); // smooth via CSS, only without reduced motion
  };

  return (
    <section ref={tileRef} aria-roledescription="carrusel" aria-label={`Fotos de ${name}`} className={tile}>
      {/* Before the track in DOM order; the wrapper lets swipes through between the buttons. */}
      <div className="pointer-events-none absolute inset-x-3 top-1/2 z-10 flex -translate-y-1/2 justify-between">
        {(
          [
            ["Foto anterior", -1, "M15 19l-7-7 7-7"],
            ["Foto siguiente", 1, "M9 5l7 7-7 7"],
          ] as const
        ).map(([label, step, d]) => (
          <button
            key={label}
            type="button"
            onClick={() => go(current + step)}
            aria-label={label}
            className="pointer-events-auto relative flex h-10 w-10 items-center justify-center rounded-full bg-charcoal-deep/70 text-offwhite transition-[background-color,scale] duration-200 after:absolute after:-inset-1 hover:bg-charcoal-deep active:scale-95 focus-ring-accent"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d={d} />
            </svg>
          </button>
        ))}
      </div>

      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label="Fotos"
        className="carousel-scroll flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[1.25rem] motion-safe:scroll-smooth focus-ring-accent"
      >
        {images.map((src, i) => (
          <div
            key={src}
            role="group"
            aria-roledescription="foto"
            aria-label={`${i + 1} de ${count}`}
            className="relative h-full w-full shrink-0 snap-center"
          >
            <Image src={src} alt={`${alt} - imagen ${i + 1}`} fill priority={i === 0} sizes={sizes} className={photo} />
          </div>
        ))}
      </div>

      <span aria-hidden="true" className="absolute top-3 right-3 z-10 rounded-full bg-charcoal-deep/70 px-2.5 py-0.5 text-xs font-medium text-offwhite">
        {current + 1}/{count}
      </span>

      <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => go(i)}
            aria-label={`Ver foto ${i + 1} de ${count}`}
            aria-current={i === current ? "true" : undefined}
            className="flex h-6 min-w-6 items-center justify-center rounded-full focus-ring-accent"
          >
            {/* The current dot is wider and darker, not only a different color. */}
            <span
              className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out-expo ${
                i === current ? "w-5 bg-charcoal-deep" : "w-1.5 bg-charcoal/60"
              }`}
            />
          </button>
        ))}
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>
    </section>
  );
}
