import { statSync } from "node:fs";
import { extname, join, sep } from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import QuoteDrawer from "@/components/layout/QuoteDrawer";
import Footer from "@/components/layout/Footer";
import SkipLink from "@/components/layout/SkipLink";
import PageTransition from "@/components/layout/PageTransition";
import FichaTecnica, { type FichaDocument } from "@/components/sections/FichaTecnica";
import { CATEGORIES, CATEGORY_PAGES, PRODUCTS, fichaHref } from "@/lib/constants";
import { DOC_TYPES, formatNumber, highlights, normalizeTerm, specGroups, type Ficha, type SpecRow } from "@/lib/fichas";
// Written by scripts/build-products.mjs: only products whose ficha can go live.
import fichasData from "@/lib/fichas.generated.json";
import glosarioData from "@/content/glosario.json";

const SITE = "https://www.caribbeantropicalsolutions.com";
const FICHAS = fichasData as Record<string, Ficha>;
const GLOSSARY = Object.fromEntries(glosarioData.items.map((t) => [normalizeTerm(t.termino), t.definicion]));

type Props = { params: Promise<{ linea: string; producto: string }> };

// One page per published ficha; any other product slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.filter((p) => p.fichaSlug).map((p) => ({ linea: p.category, producto: p.fichaSlug! }));
}

async function findFicha(params: Props["params"]) {
  const { linea, producto } = await params;
  const product = PRODUCTS.find((p) => p.category === linea && p.fichaSlug === producto);
  const category = CATEGORIES.find((c) => c.slug === linea);
  const ficha = product && FICHAS[product.id];
  return product && category && ficha ? { product, category, ficha } : null;
}

const clamp = (s: string, max: number) => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/\s+\S*$/, "")}…`);

const formatBytes = (n: number) =>
  n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${formatNumber(Math.round(n / 104857.6) / 10)} MB`;

const PUBLIC_DIR = join(process.cwd(), "public");

/** Documents whose file is really in public/: a missing file would be a broken link, so it gets no row. */
function fichaDocuments(ficha: Ficha): FichaDocument[] {
  return (ficha.documentos ?? []).flatMap((d) => {
    const href = typeof d.archivo === "string" ? d.archivo.trim() : "";
    let size: number;
    try {
      const file = join(PUBLIC_DIR, decodeURI(href));
      if (!href.startsWith("/") || !file.startsWith(PUBLIC_DIR + sep)) return [];
      size = statSync(file).size;
    } catch {
      return [];
    }
    const type = DOC_TYPES[d.tipo ?? ""] ?? DOC_TYPES.otro;
    const name = typeof d.nombre === "string" ? d.nombre.trim() : "";
    const revision = typeof d.revision === "string" ? d.revision.trim().replace(/^rev\.?\s*/i, "") : "";
    const meta = [extname(href).slice(1).toUpperCase(), formatBytes(size), revision && `Rev. ${revision}`].filter(Boolean).join(" · ");
    return [{ href, label: d.tipo === "otro" && name ? name : type.label, cta: type.cta, meta }];
  });
}

/** schema.org PropertyValue: numbers keep their unit apart, as Google reads them. */
function propertyValue({ field, value, text }: SpecRow) {
  const base = { "@type": "PropertyValue", name: field.label };
  if (field.kind === "number" || field.kind === "ph") return { ...base, value, ...(field.unit && { unitText: field.unit }) };
  if (field.kind === "range") {
    const r = value as { min: number; max: number };
    return { ...base, minValue: r.min, maxValue: r.max, unitText: field.unit };
  }
  return { ...base, value: text };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findFicha(params);
  if (!found) return {};
  const { product, ficha } = found;
  const brand = product.brand.trim();
  const url = fichaHref(product);
  // The layout appends " | Caribbean Tropical" (22 chars); keep the whole title ≤ 60.
  const title = [`${product.name} ${brand}: ficha técnica`, `${product.name}: ficha técnica`].find((t) => t.length <= 38) ?? product.name;
  const facts = highlights(ficha).map((h) => `${h.label} ${h.value}`).join(", ");
  const description = clamp(`Ficha técnica de ${product.name} (${brand})${facts ? `: ${facts}` : ""}. ${ficha.description}`, 155);
  const images = [{ url: product.image, alt: product.altText }];

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | Caribbean Tropical`,
      description,
      url,
      siteName: "Caribbean Tropical Solutions S.A.",
      locale: "es_CR",
      type: "website",
      images,
    },
    twitter: { card: "summary", title: `${title} | Caribbean Tropical`, description, images },
  };
}

export default async function FichaPage({ params }: Props) {
  const found = await findFicha(params);
  if (!found) notFound();
  const { product, category, ficha } = found;
  const url = `${SITE}${fichaHref(product)}`;
  // Same row first, then the rest of the category.
  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id)
    .sort((a, b) => Number(b.subcategory === product.subcategory) - Number(a.subcategory === product.subcategory))
    .slice(0, 4);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: ficha.description,
      brand: { "@type": "Brand", name: product.brand.trim() },
      category: category.name,
      image: `${SITE}${product.image}`,
      url,
      additionalProperty: specGroups(ficha).flatMap((g) => g.rows.map(propertyValue)),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", name: "Inicio", item: SITE },
        ...(CATEGORY_PAGES[category.slug] ? [{ "@type": "ListItem", name: category.name, item: `${SITE}/productos/${category.slug}` }] : []),
        { "@type": "ListItem", name: product.name, item: url },
      ].map((item, i) => ({ ...item, position: i + 1 })),
    },
  ];

  return (
    <>
      <SkipLink />
      <Navbar />
      <QuoteDrawer />
      <PageTransition>
        <main id="main-content">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
          <FichaTecnica
            product={product}
            category={category}
            ficha={ficha}
            glossary={GLOSSARY}
            documents={fichaDocuments(ficha)}
            related={related}
          />
        </main>
      </PageTransition>
      <Footer />
    </>
  );
}
