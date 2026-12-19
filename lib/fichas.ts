// ============================================================
// Fichas técnicas — spec templates and value formatting
// ------------------------------------------------------------
// Each product type has one template: its groups, labels, order and units live
// here, so every product of that type reads the same. Products only store
// values (content/products/*.json → "ficha", edited in the CMS).
// Group ids and field keys must match the "ficha" types in public/admin/config.yml.
// No imports on purpose: scripts/fichas.test.ts loads this file straight in Node.
// ============================================================

export type FieldKind = "number" | "range" | "ratio" | "bool" | "text" | "list" | "sizes" | "sizeRange" | "ph";
export type Drawing = "containers" | "ph" | "dilution" | "temperature" | "badge" | "boot" | "sizeRange";

export interface SpecField {
  key: string;
  label: string;
  kind: FieldKind;
  unit?: string;
}

export interface GroupTemplate {
  id: string;
  title: string;
  drawing?: Drawing;
  fields: SpecField[];
}

export interface FichaTemplate {
  label: string;
  highlights: string[]; // "groupId.fieldKey", in display order
  groups: GroupTemplate[];
}

export interface Presentacion {
  nombre?: string;
  cantidad?: number | "";
  unidad?: string;
}

export interface Documento {
  tipo?: string;
  archivo?: string;
  nombre?: string;
  revision?: string;
}

export interface Ficha {
  type: string;
  description: string;
  fuente?: string;
  documentos?: Documento[];
  [group: string]: unknown;
}

const f = (key: string, label: string, kind: FieldKind = "text", unit?: string): SpecField => ({ key, label, kind, unit });

export const TEMPLATES: Record<string, FichaTemplate> = {
  limpieza: {
    label: "Limpieza y desinfección",
    highlights: ["propiedades.ph", "uso.dilucion", "uso.tiempoContacto", "presentacion.presentaciones"],
    groups: [
      {
        id: "presentacion",
        title: "Presentación",
        drawing: "containers",
        fields: [f("presentaciones", "Presentaciones disponibles", "sizes"), f("unidadesCaja", "Unidades por caja", "number", "unidades")],
      },
      {
        id: "uso",
        title: "Uso y aplicación",
        drawing: "dilution",
        fields: [
          f("superficies", "Superficies recomendadas", "list"),
          f("dilucion", "Dilución", "ratio"),
          f("tiempoContacto", "Tiempo de contacto", "number", "min"),
          f("metodo", "Método de aplicación", "list"),
          f("rendimiento", "Rendimiento"),
        ],
      },
      {
        id: "propiedades",
        title: "Propiedades",
        drawing: "ph",
        fields: [
          f("ph", "pH", "ph"),
          f("tipo", "Tipo"),
          f("ingrediente", "Ingrediente activo"),
          f("aroma", "Aroma"),
          f("color", "Color"),
          f("biodegradable", "Biodegradable", "bool"),
        ],
      },
      {
        id: "seguridad",
        title: "Seguridad",
        fields: [
          f("epp", "EPP recomendado", "list"),
          f("precauciones", "Precauciones"),
          f("almacenamiento", "Almacenamiento"),
          f("primerosAuxilios", "Primeros auxilios"),
        ],
      },
      {
        id: "registro",
        title: "Registro y origen",
        fields: [f("registroSanitario", "Registro sanitario"), f("fabricante", "Fabricante"), f("pais", "País de origen")],
      },
    ],
  },
  calzado: {
    label: "Calzado de seguridad",
    highlights: ["proteccion.clasificacion", "proteccion.puntera", "tallas.rango", "proteccion.dielectrico"],
    groups: [
      {
        id: "proteccion",
        title: "Protección",
        drawing: "badge",
        fields: [
          f("norma", "Norma", "list"),
          f("clasificacion", "Clasificación"),
          f("puntera", "Puntera"),
          f("antiperforacion", "Plantilla antiperforación", "bool"),
          f("dielectrico", "Dieléctrico", "bool"),
          f("antideslizante", "Antideslizante", "bool"),
          f("hidrocarburos", "Resistente a hidrocarburos", "bool"),
        ],
      },
      {
        id: "materiales",
        title: "Materiales",
        drawing: "boot",
        fields: [f("corte", "Corte"), f("forro", "Forro"), f("plantilla", "Plantilla"), f("suela", "Suela")],
      },
      {
        id: "tallas",
        title: "Tallas y ajuste",
        drawing: "sizeRange",
        fields: [f("rango", "Rango de tallas", "sizeRange"), f("horma", "Horma")],
      },
      { id: "uso", title: "Uso recomendado", fields: [f("ambientes", "Ambientes", "list")] },
      { id: "peso", title: "Peso", fields: [f("peso", "Peso por par", "number", "g"), f("tallaReferencia", "Talla de referencia")] },
    ],
  },
  epp: {
    label: "Otro EPP",
    highlights: ["proteccion.norma", "proteccion.nivel", "tallas.tallas"],
    groups: [
      {
        id: "proteccion",
        title: "Protección",
        drawing: "badge",
        fields: [f("norma", "Norma", "list"), f("nivel", "Nivel o clasificación"), f("riesgos", "Riesgos que cubre", "list")],
      },
      { id: "materiales", title: "Materiales", fields: [f("material", "Material"), f("recubrimiento", "Recubrimiento"), f("color", "Color")] },
      { id: "tallas", title: "Tallas", fields: [f("tallas", "Tallas disponibles", "list")] },
      { id: "uso", title: "Uso recomendado", fields: [f("tareas", "Tareas", "list"), f("ambientes", "Ambientes", "list")] },
    ],
  },
  mantenimiento: {
    label: "Mantenimiento",
    highlights: ["presentacion.presentaciones", "desempeno.temperatura", "desempeno.pelicula"],
    groups: [
      {
        id: "presentacion",
        title: "Presentación",
        drawing: "containers",
        fields: [f("presentaciones", "Contenido", "sizes"), f("formato", "Formato", "list")],
      },
      {
        id: "desempeno",
        title: "Desempeño",
        drawing: "temperature",
        fields: [
          f("temperatura", "Rango de temperatura", "range", "°C"),
          f("base", "Base"),
          f("pelicula", "Tipo de película"),
          f("secado", "Tiempo de secado", "number", "min"),
          f("certificacion", "Certificación"),
        ],
      },
      {
        id: "uso",
        title: "Uso y aplicación",
        fields: [f("superficies", "Superficies y materiales", "list"), f("aplicaciones", "Aplicaciones típicas", "list"), f("modo", "Modo de uso")],
      },
      {
        id: "seguridad",
        title: "Seguridad",
        fields: [f("inflamable", "Inflamable", "bool"), f("ventilacion", "Ventilación"), f("almacenamiento", "Almacenamiento")],
      },
    ],
  },
  herramientas: {
    label: "Herramientas",
    highlights: ["especificaciones.potencia", "especificaciones.voltaje", "especificaciones.velocidad", "dimensiones.peso"],
    groups: [
      { id: "presentacion", title: "Presentación", fields: [f("presentaciones", "Presentación", "sizes")] },
      {
        id: "especificaciones",
        title: "Especificaciones",
        fields: [
          f("potencia", "Potencia", "number", "W"),
          f("voltaje", "Voltaje", "number", "V"),
          f("velocidad", "Velocidad", "number", "rpm"),
          f("capacidad", "Capacidad"),
        ],
      },
      { id: "dimensiones", title: "Dimensiones y peso", fields: [f("dimensiones", "Dimensiones"), f("peso", "Peso", "number", "kg")] },
      { id: "incluye", title: "Incluye", fields: [f("incluye", "Incluye", "list")] },
      { id: "garantia", title: "Garantía", fields: [f("garantia", "Garantía")] },
    ],
  },
  oficina: {
    label: "Oficina y artículos generales",
    highlights: ["presentacion.presentaciones", "caracteristicas.dimensiones"],
    groups: [
      { id: "presentacion", title: "Presentación", fields: [f("presentaciones", "Presentación", "sizes")] },
      {
        id: "caracteristicas",
        title: "Características",
        fields: [f("dimensiones", "Dimensiones"), f("material", "Material"), f("color", "Color"), f("compatibilidad", "Compatibilidad")],
      },
    ],
  },
};

export const DOC_TYPES: Record<string, { label: string; cta: string }> = {
  sds: { label: "Hoja de datos de seguridad (SDS)", cta: "Descargá la hoja de seguridad" },
  tds: { label: "Ficha técnica del fabricante", cta: "Descargá la ficha técnica" },
  cert: { label: "Certificado", cta: "Descargá el certificado" },
  conformidad: { label: "Declaración de conformidad", cta: "Descargá la declaración" },
  otro: { label: "Documento", cta: "Descargá el documento" },
};

// ------------------------------------------------------------
// Formatting (es-CR: decimal comma, real minus sign)
// ------------------------------------------------------------
const nf = new Intl.NumberFormat("es-CR", { maximumFractionDigits: 3 });
export const formatNumber = (n: number) => nf.format(n).replace("-", "−");

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** pH 6,5–7,5 reads as neutral, the range cleaning-product makers call "pH neutro". */
export const phClass = (ph: number) => (ph < 6.5 ? "ácido" : ph <= 7.5 ? "neutro" : "alcalino");

export function presentacionLabel(p: Presentacion) {
  const amount = isNum(p.cantidad) ? `${formatNumber(p.cantidad)} ${str(p.unidad)}`.trim() : "";
  return [str(p.nombre), amount].filter(Boolean).join(" ");
}

export const presentaciones = (v: unknown): string[] =>
  Array.isArray(v) ? v.map((p) => presentacionLabel((p ?? {}) as Presentacion)).filter(Boolean) : [];

const listItems = (v: unknown): string[] =>
  Array.isArray(v) ? v.map(str).filter(Boolean) : str(v) ? str(v).split(",").map((s) => s.trim()).filter(Boolean) : [];

/** The value as shown on the page, or null when it isn't filled in (the row is then hidden). */
export function formatSpec(field: SpecField, v: unknown): string | null {
  const unit = field.unit ? ` ${field.unit}` : "";
  switch (field.kind) {
    case "number":
      return isNum(v) ? `${formatNumber(v)}${unit}` : null;
    case "ph":
      return isNum(v) ? `${formatNumber(v)} (${phClass(v)})` : null;
    case "ratio":
      return isNum(v) ? `1:${formatNumber(v)}` : null;
    case "range":
    case "sizeRange": {
      const r = (v ?? {}) as { min?: unknown; max?: unknown; sistema?: unknown };
      if (!isNum(r.min) || !isNum(r.max)) return null;
      const suffix = field.kind === "range" ? unit : str(r.sistema) ? ` ${str(r.sistema)}` : "";
      return `${formatNumber(r.min)} a ${formatNumber(r.max)}${suffix}`;
    }
    case "bool":
      return v === "si" ? "Sí" : v === "no" ? "No" : null;
    case "list":
      return listItems(v).join(", ") || null;
    case "sizes":
      return presentaciones(v).join(" · ") || null;
    default:
      return str(v) || null;
  }
}

export interface SpecRow {
  field: SpecField;
  value: unknown;
  text: string;
}

export interface SpecGroup extends GroupTemplate {
  values: Record<string, unknown>;
  rows: SpecRow[];
}

/** The template's groups with only the filled-in rows; empty groups are dropped. */
export function specGroups(ficha: Ficha): SpecGroup[] {
  const template = TEMPLATES[ficha.type];
  if (!template) return [];
  return template.groups
    .map((g) => {
      const values = (ficha[g.id] ?? {}) as Record<string, unknown>;
      const rows = g.fields.flatMap((field) => {
        const text = formatSpec(field, values[field.key]);
        return text ? [{ field, value: values[field.key], text }] : [];
      });
      return { ...g, values, rows };
    })
    .filter((g) => g.rows.length > 0);
}

/** Big value + small label pairs for the highlights strip. Fewer than 3 → no strip. */
export function highlights(ficha: Ficha): { value: string; label: string }[] {
  const template = TEMPLATES[ficha.type];
  if (!template) return [];
  const items = template.highlights.flatMap((path) => {
    const [groupId, key] = path.split(".");
    const field = template.groups.find((g) => g.id === groupId)?.fields.find((x) => x.key === key);
    const v = ((ficha[groupId] ?? {}) as Record<string, unknown>)[key];
    if (!field) return [];
    if (field.kind === "ph") return isNum(v) ? [{ value: `pH ${formatNumber(v)}`, label: phClass(v) }] : [];
    if (field.kind === "sizes") {
      // The first listed presentación, with its name as the label: "3,785 L / galón".
      const first = Array.isArray(v) ? ((v[0] ?? {}) as Presentacion) : null;
      if (!first || !str(first.nombre)) return [];
      return isNum(first.cantidad)
        ? [{ value: `${formatNumber(first.cantidad)} ${str(first.unidad)}`.trim(), label: str(first.nombre).toLowerCase() }]
        : [{ value: str(first.nombre), label: field.label.toLowerCase() }];
    }
    const text = formatSpec(field, v);
    return text ? [{ value: text, label: field.label.toLowerCase() }] : [];
  });
  return items.length >= 3 ? items : [];
}

/** Glossary terms match labels case- and accent-insensitively ("Dilución" = "dilucion"). */
export const normalizeTerm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
