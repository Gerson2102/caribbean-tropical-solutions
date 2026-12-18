import type { CSSProperties, ReactNode } from "react";
import { formatNumber, normalizeTerm, phClass, type Ficha, type Presentacion, type SpecGroup } from "@/lib/fichas";

// Line drawings for the fichas técnicas: they carry the page when the product
// photo is weak. Decorative only (aria-hidden): every fact drawn here is also a
// row in the spec list. Stroked shapes use pathLength={1} so globals.css can
// draw them in on scroll without measuring each path.

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const clip = (s: string, max = 22) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

function Svg({ viewBox, maxWidth, children }: { viewBox: string; maxWidth: number; children: ReactNode }) {
  return (
    <svg
      viewBox={viewBox}
      className="spec-draw block h-auto w-full text-charcoal"
      style={{ maxWidth }}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const Value = ({ x, y, children, size = 13, anchor = "middle" }: { x: number; y: number; children: ReactNode; size?: number; anchor?: "start" | "middle" | "end" }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={700} stroke="none" className="fill-charcoal-deep font-display">
    {children}
  </text>
);

const Label = ({ x, y, children, anchor = "middle" }: { x: number; y: number; children: ReactNode; anchor?: "start" | "middle" | "end" }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={11} stroke="none" className="fill-charcoal-light">
    {children}
  </text>
);

// --- Containers: one outline per presentación, its amount written inside ---
const SHAPES: { match: RegExp; textY: number; paths: string[] }[] = [
  { match: /aerosol/, textY: 98, paths: ["M30 48h40v90a4 4 0 0 1-4 4H34a4 4 0 0 1-4-4z", "M30 48q0-12 20-14 20 2 20 14", "M41 34V22h18v12", "M46 22v-6h8v6"] },
  { match: /galon/, textY: 106, paths: ["M16 64q0-10 10-12h48q10 2 10 12v74a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6z", "M24 52V38h18v14", "M54 52V34a6 6 0 0 1 6-6h12a6 6 0 0 1 6 6v18", "M62 52V38h8v14"] },
  { match: /pichinga|bidon/, textY: 106, paths: ["M18 42h64v96a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z", "M40 42V30a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v12", "M22 42V28h12v14", "M18 60h64"] },
  { match: /estanon|tambor|barril/, textY: 92, paths: ["M18 30h64a2 2 0 0 1 2 2v108a2 2 0 0 1-2 2H18a2 2 0 0 1-2-2V32a2 2 0 0 1 2-2z", "M16 66h68", "M16 108h68", "M60 30v-6h10v6"] },
  { match: /cubeta|balde/, textY: 102, paths: ["M14 46h72l-6 96H20z", "M11 46h78", "M16 46q34-38 68 0"] },
  { match: /litro|botella|atomizador|envase|ml\b/, textY: 106, paths: ["M28 64q0-8 8-10l6-4V36h16v14l6 4q8 2 8 10v74a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6z", "M42 36V24h16v12"] },
  { match: /./, textY: 104, paths: ["M16 56h68v86H16z", "M16 56l10-16h48l10 16"] },
];

function Containers({ items }: { items: Presentacion[] }) {
  const shown = items.filter((p) => str(p.nombre)).slice(0, 5);
  if (shown.length === 0) return null;
  return (
    <Svg viewBox={`0 0 ${shown.length * 100} 172`} maxWidth={shown.length * 110}>
      {shown.map((p, i) => {
        const name = str(p.nombre);
        const shape = SHAPES.find((s) => s.match.test(normalizeTerm(name)))!;
        return (
          <g key={i} transform={`translate(${i * 100} 0)`}>
            {shape.paths.map((d) => (
              <path key={d} d={d} pathLength={1} />
            ))}
            {isNum(p.cantidad) && (
              <Value x={50} y={shape.textY} size={12}>
                {`${formatNumber(p.cantidad)} ${str(p.unidad)}`.trim()}
              </Value>
            )}
            <Label x={50} y={164}>
              {clip(name, 16)}
            </Label>
          </g>
        );
      })}
    </Svg>
  );
}

// --- pH scale: 0–14 bar, marker slides to the product's value ---
function PhScale({ ph }: { ph: number }) {
  const x = (Math.min(Math.max(ph, 0), 14) / 14) * 300;
  const anchor = ph < 1.5 ? "start" : ph > 12.5 ? "end" : "middle";
  return (
    <Svg viewBox="0 0 320 76" maxWidth={420}>
      <rect x={10} y={24} width={300} height={10} rx={5} pathLength={1} />
      {Array.from({ length: 15 }, (_, i) => (
        <path key={i} d={`M${10 + (i / 14) * 300} 38v${i % 7 === 0 ? 6 : 3}`} pathLength={1} />
      ))}
      <Label x={10} y={56}>0</Label>
      <Label x={160} y={56}>7</Label>
      <Label x={310} y={56}>14</Label>
      <Label x={10} y={72} anchor="start">ácido</Label>
      <Label x={160} y={72}>neutro</Label>
      <Label x={310} y={72} anchor="end">alcalino</Label>
      <g className="spec-marker" style={{ "--x": `${x}px` } as CSSProperties}>
        <circle cx={10} cy={29} r={8} className="fill-accent stroke-charcoal-deep" />
        <Value x={10} y={13} anchor={anchor}>{`pH ${formatNumber(ph)} · ${phClass(ph)}`}</Value>
      </g>
    </Svg>
  );
}

// --- Dilution: one filled unit of product, then the units of water ---
function Dilution({ parts }: { parts: number }) {
  const empty = Math.min(Math.round(parts), 63);
  const cells = empty + 1;
  const rows = Math.ceil(cells / 16);
  return (
    <div>
      <Svg viewBox={`0 0 296 ${44 + rows * 18}`} maxWidth={360}>
        <Value x={0} y={28} size={28} anchor="start">{`1 : ${formatNumber(parts)}`}</Value>
        {Array.from({ length: cells }, (_, i) => (
          <rect
            key={i}
            x={(i % 16) * 18 + 1}
            y={42 + Math.floor(i / 16) * 18}
            width={14}
            height={14}
            rx={3}
            pathLength={1}
            className={i === 0 ? "fill-accent stroke-charcoal-deep" : undefined}
          />
        ))}
      </Svg>
      <p className="mt-2 text-sm text-charcoal-light">
        1 parte de producto por {formatNumber(parts)} partes de agua.
      </p>
    </div>
  );
}

// --- Temperature range: the bar grows from the center to min and max ---
function Temperature({ min, max }: { min: number; max: number }) {
  return (
    <Svg viewBox="0 0 320 64" maxWidth={420}>
      <path d="M10 38h300" pathLength={1} className="opacity-40" />
      <rect x={50} y={34} width={220} height={8} rx={4} stroke="none" className="spec-grow fill-accent" />
      <path d="M50 30v16M270 30v16" pathLength={1} />
      <Value x={50} y={22}>{`${formatNumber(min)} °C`}</Value>
      <Value x={270} y={22}>{`${formatNumber(max)} °C`}</Value>
      <Label x={50} y={60}>mín.</Label>
      <Label x={270} y={60}>máx.</Label>
    </Svg>
  );
}

// --- Standard badge: outlined chips, like a chip name on a spec page ---
function Badges({ items }: { items: { label: string; value: string }[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-3" aria-hidden="true">
      {items.map((b) => (
        <li key={b.label + b.value} className="spec-pop flex min-w-28 flex-col rounded-2xl border-[1.5px] border-charcoal px-5 py-3">
          <span className="text-xs text-charcoal-light">{b.label}</span>
          <span className="font-display text-2xl font-bold tracking-[-0.02em] text-charcoal-deep">{b.value}</span>
        </li>
      ))}
    </ul>
  );
}

// --- Boot: side outline with leader lines to puntera, plantilla and suela ---
function Boot({ puntera, plantilla, suela }: { puntera: string; plantilla: string; suela: string }) {
  if (!puntera && !plantilla && !suela) return null;
  return (
    <Svg viewBox="0 0 320 200" maxWidth={440}>
      <path d="M60 18H125L132 70Q136 86 156 94L248 118Q290 128 292 140V146H38Q34 146 34 142V126Q38 104 46 84L52 52Z" pathLength={1} />
      <path d="M34 132H292" pathLength={1} />
      <path d="M228 113Q244 122 246 132" pathLength={1} />
      <path d="M118 30h10M120 42h10M122 54h10" pathLength={1} />
      {puntera && (
        <>
          <path d="M256 60v56" pathLength={1} className="opacity-60" />
          <circle cx={256} cy={118} r={2.5} className="fill-charcoal-deep" stroke="none" />
          <Label x={256} y={34}>Puntera</Label>
          <Value x={256} y={50} size={12}>{clip(puntera)}</Value>
        </>
      )}
      {plantilla && (
        <>
          <path d="M225 126v38" pathLength={1} className="opacity-60" />
          <circle cx={225} cy={124} r={2.5} className="fill-charcoal-deep" stroke="none" />
          <Label x={225} y={178}>Plantilla</Label>
          <Value x={225} y={194} size={12}>{clip(plantilla, 16)}</Value>
        </>
      )}
      {suela && (
        <>
          <path d="M64 148v16" pathLength={1} className="opacity-60" />
          <circle cx={64} cy={146} r={2.5} className="fill-charcoal-deep" stroke="none" />
          <Label x={40} y={178} anchor="start">Suela</Label>
          <Value x={40} y={194} size={12} anchor="start">{clip(suela, 16)}</Value>
        </>
      )}
    </Svg>
  );
}

// --- Size range: a row of sizes with the available ones highlighted ---
function SizeRange({ min, max, sistema }: { min: number; max: number; sistema: string }) {
  const from = Math.max(Math.floor(min) - 1, 0);
  const to = Math.ceil(max) + 1;
  if (to - from > 30 || max < min) return null;
  const sizes = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const first = sizes.findIndex((s) => s >= min);
  const last = sizes.findLastIndex((s) => s <= max);
  const width = sizes.length * 24 + (sistema ? 34 : 4);
  return (
    <Svg viewBox={`0 0 ${width} 40`} maxWidth={Math.min(width * 1.3, 520)}>
      <rect x={first * 24 + 2} y={4} width={(last - first + 1) * 24 - 2} height={30} rx={8} stroke="none" className="spec-grow fill-accent" />
      {sizes.map((s, i) => (
        <text
          key={s}
          x={i * 24 + 13}
          y={24}
          textAnchor="middle"
          fontSize={13}
          stroke="none"
          className={i >= first && i <= last ? "fill-charcoal-deep font-semibold" : "fill-charcoal-light"}
        >
          {s}
        </text>
      ))}
      {sistema && <Label x={sizes.length * 24 + 8} y={24} anchor="start">{sistema}</Label>}
    </Svg>
  );
}

/** The group's drawing, or nothing when the values it needs aren't filled in. */
export default function FichaDrawing({ group, ficha }: { group: SpecGroup; ficha: Ficha }) {
  const v = group.values;
  switch (group.drawing) {
    case "containers":
      return Array.isArray(v.presentaciones) ? <Containers items={v.presentaciones as Presentacion[]} /> : null;
    case "ph":
      return isNum(v.ph) ? <PhScale ph={v.ph} /> : null;
    case "dilution":
      return isNum(v.dilucion) && v.dilucion > 0 ? <Dilution parts={v.dilucion} /> : null;
    case "temperature": {
      const r = (v.temperatura ?? {}) as { min?: unknown; max?: unknown };
      return isNum(r.min) && isNum(r.max) ? <Temperature min={r.min} max={r.max} /> : null;
    }
    case "badge": {
      const normas = Array.isArray(v.norma) ? v.norma.map(str).filter(Boolean) : [];
      const level = str(v.clasificacion) || str(v.nivel);
      return (
        <Badges
          items={[
            ...normas.map((n) => ({ label: "Norma", value: n })),
            ...(level ? [{ label: str(v.clasificacion) ? "Clasificación" : "Nivel", value: level }] : []),
          ]}
        />
      );
    }
    case "boot": {
      const proteccion = (ficha.proteccion ?? {}) as Record<string, unknown>;
      return <Boot puntera={str(proteccion.puntera)} plantilla={str(v.plantilla)} suela={str(v.suela)} />;
    }
    case "sizeRange": {
      const r = (v.rango ?? {}) as { min?: unknown; max?: unknown; sistema?: unknown };
      return isNum(r.min) && isNum(r.max) ? <SizeRange min={r.min} max={r.max} sistema={str(r.sistema)} /> : null;
    }
    default:
      return null;
  }
}
