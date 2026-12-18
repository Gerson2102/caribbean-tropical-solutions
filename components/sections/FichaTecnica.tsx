import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { CATEGORY_PAGES, type Category, type Product } from "@/lib/constants";
import { highlights, normalizeTerm, presentaciones, specGroups, type Ficha } from "@/lib/fichas";
import FichaDrawing from "@/components/ui/FichaDrawings";
import ProductCarousel from "@/components/ui/ProductCarousel";
import { FichaProvider, MobileBar, QuoteButton, SizeChips, StickyBar, WhatsAppButton } from "@/components/ui/FichaClient";

export interface FichaDocument {
  href: string;
  label: string;
  cta: string;
  meta: string; // "PDF · 240 KB · Rev. 2024"
}

const groupClass =
  "spec-reveal grid gap-4 border-t border-charcoal/10 py-8 md:py-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10";
const headingClass = "font-display text-lg font-bold tracking-[-0.02em] text-charcoal-deep";

/** A spec label, with a "?" that opens its plain-Spanish explanation when the glossary has one. */
function Term({ label, id, glossary }: { label: string; id: string; glossary: Record<string, string> }) {
  const definition = glossary[normalizeTerm(label)];
  if (!definition) return <>{label}</>;
  return (
    <>
      {label}
      <button
        type="button"
        popoverTarget={id}
        aria-label={`Qué significa ${label}`}
        // 24px dot, 44px tap area.
        className="relative ml-2 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-charcoal/30 text-xs font-semibold text-charcoal-deep transition-[background-color,border-color,scale] duration-200 after:absolute after:-inset-2.5 hover:border-charcoal-deep hover:bg-charcoal-deep/5 active:scale-95 focus-ring-accent"
      >
        ?
      </button>
      <div
        id={id}
        popover="auto"
        className="spec-popover m-auto w-[min(22rem,calc(100vw-2.5rem))] rounded-2xl bg-white p-5 text-left text-charcoal shadow-[var(--shadow-card-hover)]"
      >
        <p className="font-display text-base font-bold text-charcoal-deep">{label}</p>
        <p className="mt-2 text-[15px] leading-relaxed">{definition}</p>
        <button
          type="button"
          popoverTarget={id}
          popoverTargetAction="hide"
          className="mt-4 inline-flex h-11 items-center rounded-full border border-charcoal/20 px-5 text-sm font-semibold text-charcoal-deep transition-[border-color,color,scale] duration-200 hover:border-primary hover:text-primary active:scale-95 focus-ring-accent"
        >
          Entendido
        </button>
      </div>
    </>
  );
}

export default function FichaTecnica({
  product,
  category,
  ficha,
  glossary,
  documents,
  related,
}: {
  product: Product;
  category: Category;
  ficha: Ficha;
  glossary: Record<string, string>;
  documents: FichaDocument[];
  related: Product[];
}) {
  const groups = specGroups(ficha);
  const strip = highlights(ficha);
  const sizes = presentaciones((ficha.presentacion as Record<string, unknown> | undefined)?.presentaciones);
  const brand = product.brand.trim();
  const fuente = typeof ficha.fuente === "string" ? ficha.fuente.trim().replace(/^fuente:\s*/i, "") : "";
  const nav = [
    ...groups.map((g) => ({ id: `spec-${g.id}`, title: g.title })),
    ...(documents.length > 0 ? [{ id: "spec-documentos", title: "Documentos" }] : []),
  ];
  const categoryHref = CATEGORY_PAGES[category.slug] ? `/productos/${category.slug}` : "/#catalogo";
  const linkClass = "focus-ring-accent rounded transition-colors duration-200 hover:text-accent active:opacity-80";

  return (
    <FichaProvider info={{ id: product.id, name: product.name, brand }}>
      <section className="noise-overlay relative overflow-hidden bg-deep-green pt-28 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20">
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16 lg:px-8">
          <div>
            <nav aria-label="Ruta de navegación" className="text-sm text-offwhite/60">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/" className={linkClass}>
                    Inicio
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href={categoryHref} className={linkClass}>
                    {category.name}
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-offwhite">
                  {product.name}
                </li>
              </ol>
            </nav>
            <h1 className="mt-6 font-display text-[clamp(2rem,4.5vw,3.25rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-offwhite">
              {product.name}
            </h1>
            <p className="mt-3 font-display text-sm font-semibold text-accent">{brand}</p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-offwhite/75 md:text-lg">{ficha.description}</p>
            {sizes.length > 0 && <SizeChips sizes={sizes} />}
          </div>
          <div className="spec-hero-img relative mx-auto aspect-square w-full max-w-[280px] overflow-hidden rounded-[1.25rem] bg-offwhite lg:max-w-[360px]">
            <Image
              src={product.image}
              alt={product.altText}
              fill
              priority
              sizes="(min-width: 1024px) 360px, 280px"
              className="object-contain p-8 mix-blend-multiply"
            />
          </div>
        </div>
      </section>

      {/* view-timeline: the bar's progress line tracks reading through the specs (globals.css). */}
      <div className="spec-specs bg-offwhite">
        <StickyBar groups={nav} />
        <div className="mx-auto max-w-7xl px-5 pb-16 md:pb-24 lg:px-8">
          {strip.length > 0 && (
            <section aria-label="Lo más importante" className="py-10 md:py-14">
              <ul className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
                {strip.map((h, i) => (
                  <li key={h.label} className="spec-highlight" style={{ "--i": i } as CSSProperties}>
                    <p className="font-display text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold leading-none tracking-[-0.04em] text-charcoal-deep">
                      {h.value}
                    </p>
                    <p className="mt-2 text-sm text-charcoal-light">{h.label}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {groups.map((g) => (
            <section key={g.id} id={`spec-${g.id}`} data-title={g.title} aria-labelledby={`spec-${g.id}-h`} className={groupClass}>
              <h2 id={`spec-${g.id}-h`} className={headingClass}>
                {g.title}
              </h2>
              <div className="min-w-0 space-y-6">
                <FichaDrawing group={g} ficha={ficha} />
                <dl className="divide-y divide-charcoal/10">
                  {g.rows.map((row) => (
                    <div key={row.field.key} className="grid gap-1 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-6">
                      <dt className="flex items-center text-sm text-charcoal-light">
                        <Term label={row.field.label} id={`g-${g.id}-${row.field.key}`} glossary={glossary} />
                      </dt>
                      <dd className="text-[15px] font-medium text-charcoal-deep">{row.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>
          ))}

          {documents.length > 0 && (
            <section id="spec-documentos" data-title="Documentos" aria-labelledby="spec-documentos-h" className={groupClass}>
              <h2 id="spec-documentos-h" className={headingClass}>
                Documentos
              </h2>
              <ul className="divide-y divide-charcoal/10">
                {documents.map((d, i) => (
                  <li key={d.href} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3">
                    <span
                      aria-hidden="true"
                      className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg border-[1.5px] border-charcoal/70 font-display text-[10px] font-bold text-charcoal-deep"
                    >
                      {d.meta.split(" · ")[0]}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center text-[15px] font-medium text-charcoal-deep">
                        <Term label={d.label} id={`g-doc-${i}`} glossary={glossary} />
                      </div>
                      <p className="text-sm text-charcoal-light">{d.meta}</p>
                    </div>
                    <a
                      href={d.href}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex h-11 w-full items-center justify-center rounded-full border border-charcoal/20 px-5 text-sm font-semibold text-charcoal-deep transition-[border-color,color,scale] duration-200 hover:border-primary hover:text-primary active:scale-95 focus-ring-accent sm:w-auto"
                    >
                      {d.cta}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {fuente && <p className="border-t border-charcoal/10 pt-6 text-xs text-charcoal-light">Fuente: {fuente}.</p>}
        </div>
      </div>

      <section id="consulta" className="overflow-x-clip bg-deep-green py-14 md:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h2 className="text-section max-w-3xl font-display font-extrabold text-offwhite">¿Tenés dudas sobre este producto?</h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-offwhite/75 md:text-lg">
            Agregalo a tu cotización o escribinos por WhatsApp y te ayudamos a elegir.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <QuoteButton size="lg" />
            <WhatsAppButton />
          </div>

          {related.length > 0 && (
            <div className="mt-16 space-y-6 md:mt-24">
              <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-offwhite md:text-3xl">También te puede interesar</h2>
              <ProductCarousel title={category.name} products={related} />
            </div>
          )}
        </div>
      </section>

      <MobileBar />
    </FichaProvider>
  );
}
