import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";
import { useBrief, type LabDesign } from "../lib/brief";
import { useToast } from "../lib/toast";
import { scrollToId } from "../lib/scroll";
import type { L } from "../data/projects";
import Lines from "./Lines";

/* Build your fit: tech-flat garment builder (jacket, polo, tee, vest). */

type Garment = "jacket" | "polo" | "tee" | "vest";
type Lettering = "block" | "script" | "varsity";
type Technique = "embroidery" | "screen" | "dtf";
type Front = "none" | "text" | "patch" | "center";

const FABRICS = [
  { name: "Forest", c: "#1F3B2F" }, { name: "Navy", c: "#1E2A44" }, { name: "Black", c: "#1B1B1B" },
  { name: "Denim", c: "#2E4263" }, { name: "Royal", c: "#2349A8" }, { name: "Maroon", c: "#5E1E28" },
  { name: "Brick", c: "#9A3F2B" }, { name: "Mustard", c: "#C4943A" }, { name: "Sage", c: "#8FA07A" },
  { name: "Grey", c: "#8A8D8C" }, { name: "Greige", c: "#D8CFBA" }, { name: "White", c: "#F1EFEA" },
];
const INKS = [
  { name: "Gold", c: "#DCBD79" }, { name: "Cream", c: "#F1EAD6" }, { name: "Forest", c: "#1F3B2F" }, { name: "White", c: "#FFFFFF" },
  { name: "Black", c: "#161616" }, { name: "Maroon", c: "#7A2331" }, { name: "Sage", c: "#B7C28C" }, { name: "Red", c: "#C8352B" },
];

const T = {
  title: { id: "Rakit desainmu", en: "Build your fit" },
  lead: { id: "Pilih jenis pakaian, warna tiap panel, tulisan, dan tekniknya. Spec sheet terisi otomatis dan bisa langsung masuk ke brief.", en: "Pick the garment, colour every panel, drop your text and pick the technique. The spec sheet writes itself and slides straight into your brief." },
  garment: { id: "Jenis pakaian", en: "Garment" },
  jacket: { id: "Jaket", en: "Jacket" }, polo: { id: "Polo", en: "Polo" }, tee: { id: "Kaos", en: "Tee" }, vest: { id: "Rompi", en: "Vest" },
  sleeve: { id: "Lengan", en: "Sleeve" }, short: { id: "Pendek", en: "Short" }, long: { id: "Panjang", en: "Long" },
  colours: { id: "Warna", en: "Colours" },
  body: { id: "Badan", en: "Body" }, sleeves: { id: "Lengan", en: "Sleeves" },
  collarJ: { id: "Kerah", en: "Collar" }, collarP: { id: "Kerah & rib lengan", en: "Collar & sleeve rib" }, collarT: { id: "Rib leher", en: "Neck rib" }, collarV: { id: "Lis tepi", en: "Binding" },
  ink: { id: "Warna bordir / sablon", en: "Embroidery / print colour" },
  back: { id: "Punggung", en: "Back" },
  backText: { id: "Tulisan punggung", en: "Back text" }, backPh: { id: "mis. WELDING 24", en: "e.g. CLASS OF 26" },
  lettering: { id: "Gaya huruf", en: "Lettering" }, block: { id: "Blok", en: "Block" }, script: { id: "Script", en: "Script" }, varsity: { id: "Varsity", en: "Varsity" },
  size: { id: "Ukuran tulisan", en: "Text size" },
  front: { id: "Depan", en: "Front" },
  fNone: { id: "Polos", en: "Clean" }, fText: { id: "Tulisan dada", en: "Chest text" }, fPatch: { id: "Patch logo", en: "Logo patch" }, fCenter: { id: "Tengah dada", en: "Centre chest" },
  frontText: { id: "Tulisan depan", en: "Front text" }, frontPh: { id: "mis. TKJ", en: "e.g. CREW" },
  finish: { id: "Finishing", en: "Finish" },
  technique: { id: "Teknik", en: "Technique" }, embroidery: { id: "Bordir", en: "Embroidery" }, screen: { id: "Sablon", en: "Screen print" }, dtf: { id: "DTF", en: "DTF" },
  pocket: { id: "Saku dada", en: "Chest pocket" }, contrast: { id: "Jahitan kontras", en: "Contrast stitching" },
  viewFront: { id: "Depan", en: "Front" }, viewBack: { id: "Belakang", en: "Back" },
  spec: { id: "Spec sheet", en: "Spec sheet" },
  shuffle: { id: "Acak", en: "Shuffle" }, reset: { id: "Ulang", en: "Reset" },
  use: { id: "Pakai di brief", en: "Send to brief" }, used: { id: "Desain masuk ke brief", en: "Fit locked into your brief" },
  on: { id: "Ya", en: "Yes" }, off: { id: "Tidak", en: "No" },
} satisfies Record<string, L>;

const W_AVAIL: Record<Garment, number> = { jacket: 140, polo: 160, tee: 166, vest: 150 };

const P = {
  jSleeve: "M120 82 L80 98 Q66 150 58 236 L50 330 L92 334 L104 230 L114 172 Z",
  jCuff: "M50 330 L92 334 L91 356 L48 352 Z",
  jBodyF: "M152 62 L118 80 L110 384 Q200 396 290 384 L282 80 L248 62 Q200 98 152 62 Z",
  jBodyB: "M152 62 L118 80 L110 384 Q200 396 290 384 L282 80 L248 62 Q200 74 152 62 Z",
  jHem: "M111 368 Q200 380 289 368 L290 384 Q200 396 110 384 Z",
  jBand: "M152 62 Q200 44 248 62 L244 72 Q200 60 156 72 Z",
  jLapel: "M152 62 L132 73 L166 124 L200 97 Q172 88 152 62 Z",
  jCollarB: "M148 58 Q200 38 252 58 L256 82 Q200 66 144 82 Z",
  tBodyF: "M146 56 L100 76 L106 398 Q200 408 294 398 L300 76 L254 56 Q200 96 146 56 Z",
  tBodyB: "M146 56 L100 76 L106 398 Q200 408 294 398 L300 76 L254 56 Q200 72 146 56 Z",
  tSleeveS: "M100 76 L50 104 L72 172 L106 158 Z",
  tSleeveSRib: "M64 160 L72 172 L106 158 L104 146 Z",
  tSleeveL: "M100 76 L64 100 Q50 230 46 362 L82 366 Q94 250 106 166 Z",
  tSleeveLRib: "M46 352 L82 356 L82 378 L45 374 Z",
  tRibF: "M146 56 Q200 96 254 56 L263 61 Q200 108 137 61 Z",
  tRibB: "M146 56 Q200 72 254 56 L262 62 Q200 82 138 62 Z",
  pBodyF: "M150 54 L100 76 L106 398 Q200 408 294 398 L300 76 L250 54 Q200 70 150 54 Z",
  pCollar: "M150 54 Q200 42 250 54 L244 62 Q200 54 156 62 Z",
  pFlap: "M152 58 L134 68 L168 110 L196 86 Q174 78 152 58 Z",
  pCollarB: "M146 52 Q200 36 254 52 L258 74 Q200 60 142 74 Z",
  vBodyF: "M150 56 L128 62 Q122 128 104 162 L108 392 Q200 402 292 392 L296 162 Q278 128 272 62 L250 56 L200 156 Z",
  vBodyB: "M150 56 L128 62 Q122 128 104 162 L108 392 Q200 402 292 392 L296 162 Q278 128 272 62 L250 56 Q200 72 150 56 Z",
  vArm: "M128 62 Q122 128 104 162",
  vNeckF: "M150 56 L200 156 L250 56",
  vNeckB: "M150 56 Q200 72 250 56",
  vHem: "M108 378 Q200 388 292 378 L292 392 Q200 402 108 392 Z",
};

type S = { body: string; sleeves: string; collar: string; ink: string };
type Cfg = {
  g: Garment; sleeve: "short" | "long"; s: S; text: string; lettering: Lettering; size: number;
  front: Front; frontText: string; technique: Technique; pocket: boolean; contrast: boolean;
};

function Layer({ d, fill, mirror }: { d: string; fill: string; mirror?: boolean }) {
  return (
    <g transform={mirror ? "matrix(-1 0 0 1 400 0)" : undefined}>
      <path d={d} fill={fill} className="jl__fill" />
      <path d={d} fill="url(#jl-twill)" />
      <path d={d} fill="url(#jl-shade)" />
      <path d={d} fill="none" className="jl__line" />
    </g>
  );
}
const Both = ({ d, fill }: { d: string; fill: string }) => (<><Layer d={d} fill={fill} /><Layer d={d} fill={fill} mirror /></>);

function Deco({ x, y, text, size, c }: { x: number; y: number; text: string; size: number; c: Cfg }) {
  if (!text) return null;
  const { lettering, technique, s } = c;
  return (
    <text
      x={x} y={y} textAnchor="middle" fontSize={size} fill={s.ink}
      className={`jl__text is-${lettering} tech-${technique}`}
      stroke={lettering === "varsity" ? s.collar : technique === "embroidery" ? s.ink : "none"}
      transform={lettering === "script" ? `rotate(-6 ${x} ${y})` : undefined}
    >
      {text}
    </text>
  );
}

function Flat({ side, c }: { side: "front" | "back"; c: Cfg }) {
  const { g, s } = c;
  const dx = side === "front" ? 0 : 420;
  const stitch = c.contrast ? "jl__stitch is-contrast" : "jl__stitch";
  const len = Math.max(c.text.length, 3);
  const k = c.size / 100;
  const base = c.lettering === "script"
    ? Math.min(48, (W_AVAIL[g] + 20) / (len * 0.42))
    : Math.min(30, W_AVAIL[g] / (len * (c.lettering === "varsity" ? 0.92 : 0.86)));
  const backY = g === "jacket" ? 196 : g === "vest" ? 204 : 182;
  const chestX = g === "jacket" ? 241 : g === "vest" ? 252 : 240;
  const chestY = g === "jacket" ? 140 : g === "vest" ? 178 : 140;
  const fLen = Math.max(c.frontText.length, 2);
  const chestSize = c.lettering === "script" ? Math.min(20, 64 / (fLen * 0.42)) : Math.min(12, 50 / (fLen * 0.86));
  const centerSize = c.lettering === "script" ? Math.min(34, 130 / (fLen * 0.42)) : Math.min(22, 120 / (fLen * 0.86));

  return (
    <g transform={`translate(${dx} 0)`}>
      {g === "jacket" && (
        <>
          <Both d={P.jSleeve} fill={s.sleeves} />
          <Both d={P.jCuff} fill={s.sleeves} />
          <Layer d={side === "front" ? P.jBodyF : P.jBodyB} fill={s.body} />
          <Layer d={P.jHem} fill={s.body} />
          {side === "front" ? (
            <>
              <Layer d={P.jBand} fill={s.collar} />
              <Both d={P.jLapel} fill={s.collar} />
              <line x1="200" y1="98" x2="200" y2="388" className="jl__zip" />
              <rect x="196" y="100" width="8" height="15" rx="2" className="jl__pull" />
              <path d="M192 104 L192 368 M208 104 L208 368" className={stitch} />
              <path d="M138 262 L151 324 M144 260 L157 322" className="jl__line jl__thin" />
              <path d="M262 262 L249 324 M256 260 L243 322" className="jl__line jl__thin" />
            </>
          ) : (
            <>
              <Layer d={P.jCollarB} fill={s.collar} />
              <path d="M118 130 Q200 142 282 130" className="jl__line jl__thin" />
              <path d="M118 136 Q200 148 282 136" className={stitch} />
            </>
          )}
          <path d="M114 372 Q200 383 286 372" className={stitch} />
          <path d="M52 336 L91 340 M309 340 L348 336" className={stitch} />
        </>
      )}

      {(g === "tee" || g === "polo") && (
        <>
          {c.sleeve === "short" ? (
            <>
              <Both d={P.tSleeveS} fill={s.sleeves} />
              <Both d={P.tSleeveSRib} fill={g === "polo" ? s.collar : s.sleeves} />
            </>
          ) : (
            <>
              <Both d={P.tSleeveL} fill={s.sleeves} />
              <Both d={P.tSleeveLRib} fill={g === "polo" ? s.collar : s.sleeves} />
            </>
          )}
          <Layer d={g === "polo" ? (side === "front" ? P.pBodyF : P.tBodyB) : side === "front" ? P.tBodyF : P.tBodyB} fill={s.body} />
          {g === "tee" && <Layer d={side === "front" ? P.tRibF : P.tRibB} fill={s.collar} />}
          {g === "polo" && side === "front" && (
            <>
              <rect x="191" y="62" width="18" height="78" fill={s.body} className="jl__line" />
              <rect x="191" y="62" width="18" height="78" fill="url(#jl-shade)" />
              {[80, 102, 124].map((y) => <circle key={y} cx="200" cy={y} r="3.2" className="jl__btn" />)}
              <Layer d={P.pCollar} fill={s.collar} />
              <Both d={P.pFlap} fill={s.collar} />
            </>
          )}
          {g === "polo" && side === "back" && <Layer d={P.pCollarB} fill={s.collar} />}
          <path d="M110 386 Q200 395 290 386" className={stitch} />
          {c.sleeve === "short"
            ? <path d="M66 150 L102 136 M334 150 L298 136" className={stitch} />
            : <path d="M48 346 L82 350 M352 346 L318 350" className={stitch} />}
          {side === "front" && c.pocket && (
            <g>
              <rect x="222" y="150" width="40" height="44" rx="3" fill={s.body} className="jl__line" />
              <rect x="222" y="150" width="40" height="44" rx="3" fill="url(#jl-shade)" />
              <path d="M225 157 h34" className={stitch} />
            </g>
          )}
        </>
      )}

      {g === "vest" && (
        <>
          <Layer d={side === "front" ? P.vBodyF : P.vBodyB} fill={s.body} />
          <Layer d={P.vHem} fill={s.body} />
          <path d={P.vArm} className="jl__bind" stroke={s.collar} />
          <path d={P.vArm} className="jl__bind" stroke={s.collar} transform="matrix(-1 0 0 1 400 0)" />
          <path d={side === "front" ? P.vNeckF : P.vNeckB} className="jl__bind" stroke={s.collar} />
          {side === "front" && (
            <>
              <line x1="200" y1="158" x2="200" y2="396" className="jl__zip" />
              <rect x="196" y="160" width="8" height="14" rx="2" className="jl__pull" />
              <path d="M128 290 h40 M232 290 h40" className="jl__line" />
              <path d="M128 296 h40 M232 296 h40" className={stitch} />
              {c.pocket && <rect x="234" y="214" width="34" height="8" rx="2" className="jl__welt" />}
            </>
          )}
          <path d="M112 382 Q200 392 288 382" className={stitch} />
        </>
      )}

      {side === "back" && <Deco x={200} y={backY} text={c.text} size={base * k} c={c} />}
      {side === "front" && c.front === "text" && <Deco x={chestX} y={chestY} text={c.frontText} size={chestSize} c={c} />}
      {side === "front" && c.front === "center" && g === "tee" && <Deco x={200} y={184} text={c.frontText} size={centerSize} c={c} />}
      {side === "front" && c.front === "patch" && (
        <g>
          <rect x={chestX - 15} y={chestY - 13} width="30" height="18" rx="3" fill={s.ink} className="jl__fill" />
          <rect x={chestX - 12.5} y={chestY - 10.5} width="25" height="13" rx="2" fill="none" stroke="rgba(0,0,0,.4)" strokeDasharray="2 2" strokeWidth=".8" />
          <text x={chestX} y={chestY - 1} textAnchor="middle" fontSize="7" className="jl__patchT" fill={s.body}>SC</text>
        </g>
      )}
    </g>
  );
}

function Swatches({ label, list, value, onPick }: { label: string; list: { name: string; c: string }[]; value: string; onPick: (c: string) => void }) {
  const cur = list.find((x) => x.c === value);
  return (
    <div className="sw">
      <p className="sw__label">{label}<span>{cur?.name}</span></p>
      <div className="sw__row" role="radiogroup" aria-label={label}>
        {list.map((x) => (
          <button key={x.c} role="radio" aria-checked={x.c === value} aria-label={x.name} className="sw__dot" style={{ ["--c" as string]: x.c }} onClick={() => onPick(x.c)} />
        ))}
      </div>
    </div>
  );
}

function Seg<V extends string>({ label, value, opts, onChange, hideLabel }: { label: string; value: V; opts: { v: V; l: string; cls?: string }[]; onChange: (v: V) => void; hideLabel?: boolean }) {
  return (
    <div className="sw">
      {!hideLabel && <p className="sw__label">{label}</p>}
      <div className="seg seg--wrap" role="group" aria-label={label}>
        {opts.map((o) => (
          <button key={o.v} aria-pressed={value === o.v} className={o.cls} onClick={() => onChange(o.v)}>{o.l}</button>
        ))}
      </div>
    </div>
  );
}

const DEFAULTS: Record<Garment, Partial<Cfg>> = {
  jacket: { s: { body: "#1F3B2F", sleeves: "#1F3B2F", collar: "#C4943A", ink: "#DCBD79" }, text: "FIT CHECK", technique: "embroidery", front: "patch", frontText: "", sleeve: "long" },
  polo: { s: { body: "#F1EFEA", sleeves: "#F1EFEA", collar: "#1F3B2F", ink: "#1F3B2F" }, text: "SERAT CREW", technique: "embroidery", front: "text", frontText: "CREW", sleeve: "short" },
  tee: { s: { body: "#1B1B1B", sleeves: "#1B1B1B", collar: "#1B1B1B", ink: "#F1EAD6" }, text: "MAIN CHARACTER", technique: "screen", front: "center", frontText: "Cerita", sleeve: "short" },
  vest: { s: { body: "#2E4263", sleeves: "#2E4263", collar: "#C4943A", ink: "#F1EAD6" }, text: "SITE TEAM", technique: "embroidery", front: "text", frontText: "TKP", sleeve: "short" },
};

const initial: Cfg = {
  g: "jacket", sleeve: "long", s: DEFAULTS.jacket.s!, text: "FIT CHECK", lettering: "block", size: 100,
  front: "patch", frontText: "", technique: "embroidery", pocket: false, contrast: false,
};

const GIcon = ({ g }: { g: Garment }) => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    {g === "jacket" && <path d="M14 7l-7 4-3 22h6l1-12v14h18V21l1 12h6l-3-22-7-4-6 5z M20 12v21" />}
    {g === "polo" && <path d="M15 7l-9 5 3 9 4-2v15h14V19l4 2 3-9-9-5-5 4z M20 11v8 M16 7l4 4 4-4" />}
    {g === "tee" && <path d="M15 7l-9 5 3 9 4-2v15h14V19l4 2 3-9-9-5q-5 5-10 0z" />}
    {g === "vest" && <path d="M14 7l-3 3q0 6-3 10v14h24V20q-3-4-3-10l-3-3-6 11z M20 18v16" />}
  </svg>
);

export default function JacketLab() {
  const { t, lang } = useI18n();
  const brief = useBrief();
  const toast = useToast();
  const [c, setC] = useState<Cfg>(initial);
  const [view, setView] = useState<"front" | "back">("back");
  const [narrow, setNarrow] = useState(false);
  const set = (p: Partial<Cfg>) => setC((x) => ({ ...x, ...p }));

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 720px)");
    const f = () => setNarrow(mq.matches);
    f(); mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  const pickGarment = (g: Garment) => setC((x) => ({ ...x, ...DEFAULTS[g], g, pocket: false }));

  const name = (list: { name: string; c: string }[], v: string) => list.find((x) => x.c === v)?.name ?? v;
  const collarLabel = c.g === "jacket" ? T.collarJ : c.g === "polo" ? T.collarP : c.g === "tee" ? T.collarT : T.collarV;
  const frontLabel = { none: T.fNone, text: T.fText, patch: T.fPatch, center: T.fCenter }[c.front];

  const specRows = useMemo<[string, string][]>(() => {
    const rows: [string, string][] = [
      [t(T.garment), `${t(T[c.g])}${c.g === "tee" || c.g === "polo" ? `, ${t(T.sleeve).toLowerCase()} ${t(T[c.sleeve]).toLowerCase()}` : ""}`],
      [t(T.body), name(FABRICS, c.s.body)],
    ];
    if (c.g !== "vest") rows.push([t(T.sleeves), name(FABRICS, c.s.sleeves)]);
    rows.push([t(collarLabel), name(FABRICS, c.s.collar)]);
    rows.push([t(T.technique), `${t(T[c.technique])}, ${name(INKS, c.s.ink)}`]);
    rows.push([t(T.backText), c.text ? `"${c.text}" (${t(T[c.lettering])}, ${c.size}%)` : "-"]);
    rows.push([t(T.front), c.front === "none" || c.front === "patch" ? t(frontLabel) : `${t(frontLabel)}: "${c.frontText || "-"}"`]);
    if (c.g !== "jacket") rows.push([t(T.pocket), c.pocket ? t(T.on) : t(T.off)]);
    rows.push([t(T.contrast), c.contrast ? t(T.on) : t(T.off)]);
    return rows;
  }, [c, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const shuffle = () => {
    const r = <X,>(a: X[]) => a[Math.floor(Math.random() * a.length)];
    const body = r(FABRICS).c;
    set({ s: { body, sleeves: c.g === "vest" || Math.random() > 0.4 ? body : r(FABRICS).c, collar: r(FABRICS).c, ink: r(INKS).c }, lettering: r(["block", "script", "varsity"] as Lettering[]) });
  };

  const use = () => {
    const d: LabDesign = {
      garment: c.g, sleeve: c.sleeve, body: c.s.body, sleeves: c.s.sleeves, collar: c.s.collar, thread: c.s.ink,
      text: c.text.trim(), style: c.lettering, technique: c.technique, front: c.front, frontText: c.frontText.trim(),
      pocket: c.pocket, contrast: c.contrast,
      bodyName: name(FABRICS, c.s.body), sleevesName: name(FABRICS, c.s.sleeves), collarName: name(FABRICS, c.s.collar), threadName: name(INKS, c.s.ink),
      summary: specRows.map(([k, v]) => `${k} ${v}`).join("; "),
    };
    brief.set({
      lab: d,
      products: Array.from(new Set([...brief.data.products, c.g])),
      deco: Array.from(new Set([...brief.data.deco.filter((x) => x !== "unsure"), c.technique])),
    });
    toast(t(T.used));
    setTimeout(() => scrollToId("brief"), 150);
  };

  const vb = narrow ? (view === "front" ? "20 20 380 400" : "440 20 380 400") : "20 20 800 400";
  const frontOpts: { v: Front; l: string }[] = [
    { v: "none", l: t(T.fNone) }, { v: "text", l: t(T.fText) }, { v: "patch", l: t(T.fPatch) },
    ...(c.g === "tee" ? [{ v: "center" as Front, l: t(T.fCenter) }] : []),
  ];

  return (
    <section className="jl" id="lab" aria-labelledby="jl-title">
      <div className="wrap">
        <div className="jl__head">
          <Lines className="display h2" id="jl-title" lines={[t(T.title)]} />
          <p className="lead" data-reveal="rise">{t(T.lead)}</p>
        </div>

        <div className="jl__garments" role="radiogroup" aria-label={t(T.garment)}>
          {(["jacket", "polo", "tee", "vest"] as Garment[]).map((g) => (
            <button key={g} role="radio" aria-checked={c.g === g} className="jl__gbtn" onClick={() => pickGarment(g)}>
              <GIcon g={g} />
              <span>{t(T[g])}</span>
            </button>
          ))}
        </div>

        <div className="jl__grid">
          <div className="jl__stageWrap">
            <div className="jl__stage">
              <svg viewBox={vb} className="jl__svg" role="img" aria-label={specRows.map(([k, v]) => `${k}: ${v}`).join(", ")}>
                <defs>
                  <pattern id="jl-twill" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
                    <line x1="0" y1="0" x2="0" y2="5" stroke="#000" strokeOpacity=".13" strokeWidth="1.6" />
                  </pattern>
                  <linearGradient id="jl-shade" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity=".12" />
                    <stop offset=".55" stopColor="#fff" stopOpacity="0" />
                    <stop offset="1" stopColor="#000" stopOpacity=".22" />
                  </linearGradient>
                </defs>
                <Flat side="front" c={c} />
                <Flat side="back" c={c} />
                {!narrow && (
                  <>
                    <text x="200" y="418" textAnchor="middle" className="jl__cap">{t(T.viewFront)}</text>
                    <text x="620" y="418" textAnchor="middle" className="jl__cap">{t(T.viewBack)}</text>
                  </>
                )}
              </svg>
              {narrow && (
                <div className="seg seg--center" role="group">
                  <button aria-pressed={view === "front"} onClick={() => setView("front")}>{t(T.viewFront)}</button>
                  <button aria-pressed={view === "back"} onClick={() => setView("back")}>{t(T.viewBack)}</button>
                </div>
              )}
            </div>
            <div className="spec">
              <p className="spec__t">{t(T.spec)}</p>
              <dl>
                {specRows.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
              </dl>
            </div>
          </div>

          <div className="jl__panel">
            {(c.g === "tee" || c.g === "polo") && (
              <Seg label={t(T.sleeve)} value={c.sleeve} onChange={(v) => set({ sleeve: v })} opts={[{ v: "short", l: t(T.short) }, { v: "long", l: t(T.long) }]} />
            )}
            <fieldset className="jl__group">
              <legend>{t(T.colours)}</legend>
              <Swatches label={t(T.body)} list={FABRICS} value={c.s.body} onPick={(v) => set({ s: { ...c.s, body: v, sleeves: c.g === "vest" ? v : c.s.sleeves } })} />
              {c.g !== "vest" && <Swatches label={t(T.sleeves)} list={FABRICS} value={c.s.sleeves} onPick={(v) => set({ s: { ...c.s, sleeves: v } })} />}
              <Swatches label={t(collarLabel)} list={FABRICS} value={c.s.collar} onPick={(v) => set({ s: { ...c.s, collar: v } })} />
              <Swatches label={t(T.ink)} list={INKS} value={c.s.ink} onPick={(v) => set({ s: { ...c.s, ink: v } })} />
            </fieldset>

            <fieldset className="jl__group">
              <legend>{t(T.back)}</legend>
              <div className="field">
                <label htmlFor="jl-text">{t(T.backText)} <span className="field__count">{c.text.length}/16</span></label>
                <input id="jl-text" value={c.text} maxLength={16} placeholder={t(T.backPh)} onChange={(e) => set({ text: e.target.value })} onFocus={() => setView("back")} autoComplete="off" />
              </div>
              <Seg label={t(T.lettering)} value={c.lettering} onChange={(v) => set({ lettering: v })}
                opts={[{ v: "block", l: t(T.block) }, { v: "script", l: t(T.script), cls: "seg__script" }, { v: "varsity", l: t(T.varsity), cls: "seg__varsity" }]} />
              <div className="field">
                <label htmlFor="jl-size">{t(T.size)} <span className="field__count">{c.size}%</span></label>
                <input id="jl-size" type="range" min={70} max={120} step={5} value={c.size} onChange={(e) => set({ size: Number(e.target.value) })} className="range" style={{ ["--p" as string]: `${((c.size - 70) / 50) * 100}%` }} />
              </div>
            </fieldset>

            <fieldset className="jl__group">
              <legend>{t(T.front)}</legend>
              <Seg label={t(T.front)} hideLabel value={c.front} onChange={(v) => { set({ front: v }); setView("front"); }} opts={frontOpts} />
              {(c.front === "text" || c.front === "center") && (
                <div className="field">
                  <label htmlFor="jl-ftext">{t(T.frontText)} <span className="field__count">{c.frontText.length}/10</span></label>
                  <input id="jl-ftext" value={c.frontText} maxLength={10} placeholder={t(T.frontPh)} onChange={(e) => set({ frontText: e.target.value })} onFocus={() => setView("front")} autoComplete="off" />
                </div>
              )}
            </fieldset>

            <fieldset className="jl__group">
              <legend>{t(T.finish)}</legend>
              <Seg label={t(T.technique)} value={c.technique} onChange={(v) => set({ technique: v })}
                opts={[{ v: "embroidery", l: t(T.embroidery) }, { v: "screen", l: t(T.screen) }, { v: "dtf", l: t(T.dtf) }]} />
              <div className="toggles">
                {c.g !== "jacket" && (
                  <label className="tgl"><input type="checkbox" checked={c.pocket} onChange={(e) => { set({ pocket: e.target.checked }); setView("front"); }} /><span aria-hidden="true" />{t(T.pocket)}</label>
                )}
                <label className="tgl"><input type="checkbox" checked={c.contrast} onChange={(e) => set({ contrast: e.target.checked })} /><span aria-hidden="true" />{t(T.contrast)}</label>
              </div>
            </fieldset>

            <div className="jl__actions">
              <button className="btn btn--ghost" onClick={() => { setC(initial); setView("back"); }}>{t(T.reset)}</button>
              <button className="btn btn--line" onClick={shuffle}>{t(T.shuffle)}</button>
              <button className="btn btn--gold" onClick={use} data-cursor="Lock in">{t(T.use)}</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
