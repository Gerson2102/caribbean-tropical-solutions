"use client";

// The only interactive parts of a ficha técnica page (the rest is server-rendered):
// size chips, the quote button, WhatsApp links and the two sticky bars.

import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { WHATSAPP_URL } from "@/lib/constants";
import { toggleItem, useIsInQuote } from "@/lib/quote-store";
import Button from "@/components/ui/Button";
import { CheckIcon, PlusIcon, WhatsAppIcon } from "@/components/ui/Icons";

interface FichaInfo {
  id: string;
  name: string;
  brand: string;
}

// The selected presentación goes into the WhatsApp message.
const FichaContext = createContext<{ info: FichaInfo; size: string | null; setSize: (s: string | null) => void } | null>(null);

function useFicha() {
  const ctx = use(FichaContext);
  if (!ctx) throw new Error("Ficha components must be inside <FichaProvider>");
  return ctx;
}

export function FichaProvider({ info, children }: { info: FichaInfo; children: ReactNode }) {
  const [size, setSize] = useState<string | null>(null);
  return <FichaContext value={{ info, size, setSize }}>{children}</FichaContext>;
}

export function SizeChips({ sizes }: { sizes: string[] }) {
  const { size, setSize } = useFicha();
  if (sizes.length === 1) {
    return (
      <p className="mt-6 inline-flex h-11 items-center rounded-full border border-offwhite/25 px-5 text-sm font-medium text-offwhite/85">
        {sizes[0]}
      </p>
    );
  }
  return (
    <div className="mt-6">
      <p id="ficha-sizes" className="text-sm text-offwhite/60">
        Elegí la presentación que te interesa:
      </p>
      <div role="group" aria-labelledby="ficha-sizes" className="mt-3 flex flex-wrap gap-2">
        {sizes.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={size === s}
            onClick={() => setSize(size === s ? null : s)}
            className={`h-11 rounded-full border px-5 text-sm font-medium transition-[background-color,border-color,color,scale] duration-200 active:scale-95 focus-ring-accent ${
              size === s
                ? "border-accent bg-accent text-charcoal-deep"
                : "border-offwhite/25 text-offwhite/85 hover:border-accent hover:text-accent"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

export function QuoteButton({ size = "sm", className = "" }: { size?: "sm" | "lg"; className?: string }) {
  const { info } = useFicha();
  const inQuote = useIsInQuote(info.id);
  return (
    <button
      type="button"
      onClick={() => toggleItem(info.id)}
      aria-pressed={inQuote}
      aria-label={inQuote ? `Quitar ${info.name} de la cotización` : `Agregar ${info.name} a la cotización`}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-display font-semibold transition-[background-color,color,scale] duration-200 active:scale-95 focus-ring-accent ${
        size === "lg" ? "h-12 px-7 text-sm" : "h-11 px-5 text-[13px]"
      } ${
        inQuote
          ? "bg-primary text-offwhite hover:bg-primary-dark"
          : "bg-accent text-charcoal-deep shadow-[var(--shadow-cta)] [--focus-ring-extra-shadow:var(--shadow-cta)] hover:bg-accent-light"
      } ${className}`}
    >
      {inQuote ? <CheckIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
      {inQuote ? "Agregado" : "Agregar a cotización"}
    </button>
  );
}

function useWhatsAppUrl() {
  const { info, size } = useFicha();
  const text = `Hola, quiero información sobre *${info.name}* (${info.brand})${size ? `, presentación ${size}` : ""}.`;
  return `${WHATSAPP_URL}?text=${encodeURIComponent(text)}`;
}

export function WhatsAppButton() {
  return (
    <Button href={useWhatsAppUrl()} variant="outline" icon={<WhatsAppIcon className="h-5 w-5" />}>
      Consultar por WhatsApp
    </Button>
  );
}

/** Slim bar under the navbar: product name, current spec group, quote button (desktop). */
export function StickyBar({ groups }: { groups: { id: string; title: string }[] }) {
  const { info } = useFicha();
  const [current, setCurrent] = useState("");

  // The group whose heading crosses the top band of the screen is the current one.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent((entry.target as HTMLElement).dataset.title ?? "");
      },
      { rootMargin: "-140px 0px -60% 0px" }
    );
    groups.forEach((g) => {
      const el = document.getElementById(g.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [groups]);

  return (
    <div className="sticky top-[68px] z-40 border-b border-charcoal/10 bg-offwhite/90 backdrop-blur-xl">
      <div className="mx-auto flex h-12 max-w-7xl items-center gap-4 px-5 lg:h-14 lg:px-8">
        <p className="min-w-0 flex-1 truncate font-display text-sm font-semibold text-charcoal-deep">{info.name}</p>
        {current && <p className="hidden text-sm text-charcoal-light lg:block">{current}</p>}
        <p className="shrink-0 text-xs font-medium uppercase tracking-wider text-charcoal-light">Ficha técnica</p>
        {/* Phones get the button in MobileBar instead. */}
        <div className="hidden lg:block">
          <QuoteButton />
        </div>
      </div>
      <div className="spec-progress absolute inset-x-0 bottom-0 h-0.5 bg-accent" aria-hidden="true" />
    </div>
  );
}

/** Phones: quote + WhatsApp pinned to the bottom, until the closing call to action is reached. */
export function MobileBar() {
  const [hidden, setHidden] = useState(false);
  const whatsappUrl = useWhatsAppUrl();

  useEffect(() => {
    const cta = document.getElementById("consulta");
    if (!cta) return;
    const observer = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting || entry.boundingClientRect.top < 0));
    observer.observe(cta);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      inert={hidden}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-charcoal/10 bg-offwhite/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl transition-[translate,opacity] duration-300 ease-out-expo lg:hidden ${
        hidden ? "translate-y-full opacity-0" : ""
      }`}
    >
      <div className="flex gap-3">
        <QuoteButton size="lg" className="flex-1" />
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Consultar por WhatsApp"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white transition-[scale] duration-200 hover:scale-105 active:scale-95 focus-ring-accent"
        >
          <WhatsAppIcon className="h-6 w-6" />
        </a>
      </div>
    </div>
  );
}
