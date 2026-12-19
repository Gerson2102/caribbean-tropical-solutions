// Run: pnpm test (Node's built-in runner; Node 24 strips the types itself).
import { test } from "node:test";
import assert from "node:assert/strict";
import { TEMPLATES, formatSpec, highlights, phClass, specGroups, type Ficha, type SpecField } from "../lib/fichas.ts";
import { countSpecs, isPublishable, toSlug } from "./build-products.mjs";

const field = (kind: SpecField["kind"], unit?: string): SpecField => ({ key: "x", label: "X", kind, unit });

test("values format for es-CR, with units", () => {
  assert.equal(formatSpec(field("number", "min"), 10), "10 min");
  assert.equal(formatSpec(field("number", "L"), 3.785), "3,785 L");
  assert.equal(formatSpec(field("ratio"), 64), "1:64");
  assert.equal(formatSpec(field("range", "°C"), { min: -40, max: 200 }), "−40 a 200 °C");
  assert.equal(formatSpec(field("sizeRange"), { min: 35, max: 47, sistema: "EU" }), "35 a 47 EU");
  assert.equal(formatSpec(field("ph"), 7), "7 (neutro)");
  assert.equal(formatSpec(field("bool"), "no"), "No");
  assert.equal(formatSpec(field("list"), ["Pisos", " ", "Paredes"]), "Pisos, Paredes");
  assert.equal(formatSpec(field("sizes"), [{ nombre: "Galón", cantidad: 3.785, unidad: "L" }, { nombre: "Caja" }]), "Galón 3,785 L · Caja");
  assert.equal(phClass(2), "ácido");
  assert.equal(phClass(11), "alcalino");
});

test("missing values hide the row instead of showing a placeholder", () => {
  for (const v of [undefined, null, "", "  ", [], {}, { min: 1 }, { min: 1, max: "" }]) {
    for (const kind of ["number", "range", "ratio", "bool", "text", "list", "sizes", "sizeRange", "ph"] as const) {
      assert.equal(formatSpec(field(kind), v), null, `${kind} ${JSON.stringify(v)}`);
    }
  }
});

test("groups keep template order and drop empty ones; highlights need 3", () => {
  const ficha: Ficha = {
    type: "limpieza",
    description: "Desinfectante.",
    propiedades: { ph: 7, aroma: "" },
    uso: { dilucion: 64 },
    presentacion: { presentaciones: [{ nombre: "Galón", cantidad: 3.785, unidad: "L" }] },
  };
  assert.deepEqual(specGroups(ficha).map((g) => g.id), ["presentacion", "uso", "propiedades"]);
  assert.deepEqual(highlights(ficha), [
    { value: "pH 7", label: "neutro" },
    { value: "1:64", label: "dilución" },
    { value: "3,785 L", label: "galón" },
  ]);
  assert.deepEqual(highlights({ ...ficha, uso: {} }), []);
});

test("every highlight points at a field in its template", () => {
  for (const [type, t] of Object.entries(TEMPLATES)) {
    for (const path of t.highlights) {
      const [g, k] = path.split(".");
      assert.ok(t.groups.find((x) => x.id === g)?.fields.some((x) => x.key === k), `${type}: ${path}`);
    }
  }
});

test("a ficha goes live with a description and 3 filled specs", () => {
  const specs = { type: "limpieza", uso: { dilucion: 64, tiempoContacto: "" }, propiedades: { ph: 7, aroma: "Floral" }, documentos: [{ tipo: "sds" }] };
  assert.equal(countSpecs(specs), 3);
  assert.equal(isPublishable("Desinfectante.", specs), true);
  assert.equal(isPublishable("  ", specs), false);
  assert.equal(isPublishable("Desinfectante.", { type: "mantenimiento", desempeno: { temperatura: { min: -40 } } }), false);
  assert.equal(toSlug("cera-líquida"), "cera-liquida");
  assert.equal(toSlug("silicón-abrillantador"), "silicon-abrillantador");
});
