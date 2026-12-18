// Aggregates content/products/*.json (managed by Decap CMS) into a single
// lib/products.generated.json that lib/constants.ts imports.
// Called from next.config.ts so it runs on EVERY build/dev start — including
// Vercel's `next build` — guaranteeing CMS edits always reach the live site.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// Spec pages ("fichas técnicas") go live by themselves once a product has a
// one-line description and at least this many filled-in specs.
export const MIN_SPECS = 3;

const isFilled = (v) => {
  if (typeof v === "number") return true;
  if (typeof v === "string") return v.trim() !== "";
  if (Array.isArray(v)) return v.some(isFilled);
  if (v && typeof v === "object") {
    // A range only counts when both ends are set: the page shows nothing otherwise.
    if ("min" in v || "max" in v) return typeof v.min === "number" && typeof v.max === "number";
    return Object.values(v).some(isFilled);
  }
  return false;
};

/** Filled fields across the ficha's groups. type, fuente and documentos aren't specs. */
export function countSpecs(ficha) {
  if (!ficha || typeof ficha !== "object") return 0;
  return Object.entries(ficha)
    .filter(([key, group]) => key !== "documentos" && group && typeof group === "object" && !Array.isArray(group))
    .flatMap(([, group]) => Object.values(group))
    .filter(isFilled).length;
}

export const isPublishable = (description, ficha) =>
  typeof description === "string" && description.trim() !== "" && countSpecs(ficha) >= MIN_SPECS;

/** "cera-líquida" → "cera-liquida": ASCII URLs for the spec pages. */
export const toSlug = (id) =>
  id.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function buildProducts() {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const srcDir = join(root, "content", "products");
  const outFile = join(root, "lib", "products.generated.json");
  const fichasFile = join(root, "lib", "fichas.generated.json");
  const fichas = {};

  const products = readdirSync(srcDir)
    .filter((f) => f.endsWith(".json"))
    .map((file) => {
      // `id` is the filename without extension — keeps ids stable for the quote cart.
      const id = file.replace(/\.json$/, "");
      // Spec data stays out of the catalog JSON, which client components import:
      // only the server-rendered spec page reads lib/fichas.generated.json.
      const { description, ficha, ...product } = JSON.parse(readFileSync(join(srcDir, file), "utf8"));
      const specs = Array.isArray(ficha) ? ficha[0] : undefined;
      if (isPublishable(description, specs)) {
        product.fichaSlug = toSlug(id);
        fichas[id] = { ...specs, description: description.trim() };
      }
      return { id, ...product };
    })
    .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || a.name.localeCompare(b.name));

  writeFileSync(outFile, JSON.stringify(products, null, 2) + "\n");
  writeFileSync(fichasFile, JSON.stringify(fichas, null, 2) + "\n");
  return products.length;
}

// Allow running directly: `node scripts/build-products.mjs`
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(`Built ${buildProducts()} products -> lib/products.generated.json`);
}
