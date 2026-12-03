import { useEffect, useState } from "react";
import { useI18n, dict } from "../lib/i18n";
import { useBrief, type LabDesign } from "../lib/brief";
import { useToast } from "../lib/toast";
import { scrollToId } from "../lib/scroll";
import Lines from "./Lines";

const FABRICS = [
  { name: "Forest", c: "#1F3B2F" },
  { name: "Navy", c: "#1E2A44" },
  { name: "Black", c: "#1B1B1B" },
  { name: "Denim", c: "#2E4263" },
  { name: "Royal", c: "#2349A8" },
  { name: "Maroon", c: "#5E1E28" },
  { name: "Mustard", c: "#C4943A" },
  { name: "Sage", c: "#8FA07A" },
  { name: "Greige", c: "#D8CFBA" },
  { name: "Bone", c: "#EEE9DD" },
];
const THREADS = [
  { name: "Gold", c: "#DCBD79" },
  { name: "Cream", c: "#F1EAD6" },
  { name: "Black", c: "#161616" },
  { name: "Maroon", c: "#7A2331" },
  { name: "Sage", c: "#B7C28C" },
];

const P = {
  sleeve: "M120 82 L80 98 Q66 150 58 236 L50 330 L92 334 L104 230 L114 172 Z",
  cuff: "M50 330 L92 334 L91 356 L48 352 Z",
  bodyF: "M152 62 L118 80 L110 384 Q200 396 290 384 L282 80 L248 62 Q200 98 152 62 Z",
  bodyB: "M152 62 L118 80 L110 384 Q200 396 290 384 L282 80 L248 62 Q200 74 152 62 Z",
  hem: "M111 368 Q200 380 289 368 L290 384 Q200 396 110 384 Z",
  collarBand: "M152 62 Q200 44 248 62 L244 72 Q200 60 156 72 Z",
  lapel: "M152 62 L132 73 L166 124 L200 97 Q172 88 152 62 Z",
  collarBack: "M148 58 Q200 38 252 58 L256 82 Q200 66 144 82 Z",
};

type Panel = { d: string; fill: string; mirror?: boolean };

function Layer({ d, fill, mirror }: Panel) {
  const g = mirror ? "matrix(-1 0 0 1 400 0)" : undefined;
  return (
    <g transform={g}>
      <path d={d} fill={fill} className="jl__fill" />
      <path d={d} fill="url(#jl-twill)" />
      <path d={d} fill="url(#jl-shade)" />
      <path d={d} fill="none" className="jl__line" />
    </g>
  );
}

function Flat({ side, s, text, style }: { side: "front" | "back"; s: { body: string; sleeves: string; collar: string; thread: string }; text: string; style: "block" | "script" }) {
  const dx = side === "front" ? 0 : 420;
  const len = Math.max(text.length, 3);
  const size = style === "block" ? Math.min(28, 138 / (len * 0.86)) : Math.min(46, 160 / (len * 0.42));
  return (
    <g transform={`translate(${dx} 0)`}>
      <Layer d={P.sleeve} fill={s.sleeves} />
      <Layer d={P.cuff} fill={s.sleeves} />
      <Layer d={P.sleeve} fill={s.sleeves} mirror />
      <Layer d={P.cuff} fill={s.sleeves} mirror />
      <Layer d={side === "front" ? P.bodyF : P.bodyB} fill={s.body} />
      <Layer d={P.hem} fill={s.body} />
      {side === "front" ? (
        <>
          <Layer d={P.collarBand} fill={s.collar} />
          <Layer d={P.lapel} fill={s.collar} />
          <Layer d={P.lapel} fill={s.collar} mirror />
          <line x1="200" y1="98" x2="200" y2="388" className="jl__zip" />
          <rect x="196" y="100" width="8" height="15" rx="2" className="jl__pull" />
          <path d="M192 104 L192 368 M208 104 L208 368" className="jl__stitch" />
          <path d="M138 262 L151 324 M144 260 L157 322" className="jl__line jl__thin" />
          <path d="M262 262 L249 324 M256 260 L243 322" className="jl__line jl__thin" />
          <rect x="226" y="128" width="30" height="17" rx="2" fill={s.thread} className="jl__fill" />
          <path d="M229 131h24v11h-24z" fill="none" stroke="rgba(0,0,0,.35)" strokeDasharray="2 2" strokeWidth=".8" />
        </>
      ) : (
        <>
          <Layer d={P.collarBack} fill={s.collar} />
          <path d="M118 130 Q200 142 282 130" className="jl__line jl__thin" />
          <path d="M118 136 Q200 148 282 136" className="jl__stitch" />
          <rect x="190" y="86" width="20" height="9" rx="1.5" fill="#DCBD79" />
          {text && (
            <text
              x="200" y={style === "block" ? 196 : 206} textAnchor="middle"
              className={`jl__text ${style === "script" ? "is-script" : ""}`}
              fontSize={size} fill={s.thread} stroke={s.thread}
              transform={style === "script" ? "rotate(-6 200 200)" : undefined}
            >
              {text}
            </text>
          )}
        </>
      )}
      <path d="M114 372 Q200 383 286 372" className="jl__stitch" />
      <path d="M52 336 L91 340 M309 340 L348 336" className="jl__stitch" />
    </g>
  );
}

function Swatches({ label, list, value, onPick }: { label: string; list: { name: string; c: string }[]; value: string; onPick: (c: { name: string; c: string }) => void }) {
  const cur = list.find((x) => x.c === value);
  return (
    <div className="sw">
      <p className="sw__label">{label}<span>{cur?.name}</span></p>
      <div className="sw__row" role="radiogroup" aria-label={label}>
        {list.map((x) => (
          <button
            key={x.c} role="radio" aria-checked={x.c === value} aria-label={x.name}
            className="sw__dot" style={{ ["--c" as string]: x.c }} onClick={() => onPick(x)}
          />
        ))}
      </div>
    </div>
  );
}

export default function JacketLab() {
  const { t } = useI18n();
  const brief = useBrief();
  const toast = useToast();
  const [s, setS] = useState({ body: "#1F3B2F", sleeves: "#1F3B2F", collar: "#C4943A", thread: "#DCBD79" });
  const [text, setText] = useState("FIT CHECK");
  const [style, setStyle] = useState<"block" | "script">("block");
  const [view, setView] = useState<"front" | "back">("back");
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 720px)");
    const f = () => setNarrow(mq.matches);
    f(); mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  const name = (list: { name: string; c: string }[], c: string) => list.find((x) => x.c === c)?.name ?? c;
  const shuffle = () => {
    const r = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
    const body = r(FABRICS).c;
    setS({ body, sleeves: Math.random() > 0.5 ? body : r(FABRICS).c, collar: r(FABRICS).c, thread: r(THREADS).c });
  };
  const use = () => {
    const d: LabDesign = {
      ...s, text: text.trim(), style,
      bodyName: name(FABRICS, s.body), sleevesName: name(FABRICS, s.sleeves), collarName: name(FABRICS, s.collar), threadName: name(THREADS, s.thread),
    };
    brief.set({ lab: d, products: Array.from(new Set([...brief.data.products, "jacket"])) });
    toast(t(dict.lab.used));
    setTimeout(() => scrollToId("brief"), 150);
  };

  const vb = narrow ? (view === "front" ? "20 20 380 400" : "440 20 380 400") : "20 20 800 400";

  return (
    <section className="jl" id="lab" aria-labelledby="jl-title">
      <div className="wrap">
        <div className="jl__head">
          <Lines className="display h2" id="jl-title" lines={[t(dict.lab.title)]} />
          <p className="lead" data-reveal="rise">{t(dict.lab.lead)}</p>
        </div>
        <div className="jl__grid">
          <div className="jl__stage">
            <svg viewBox={vb} className="jl__svg" role="img" aria-label={`${t(dict.lab.title)}: ${name(FABRICS, s.body)}, ${name(FABRICS, s.collar)}, ${text}`}>
              <defs>
                <pattern id="jl-twill" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
                  <rect width="5" height="5" fill="none" />
                  <line x1="0" y1="0" x2="0" y2="5" stroke="#000" strokeOpacity=".14" strokeWidth="1.6" />
                </pattern>
                <linearGradient id="jl-shade" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity=".12" />
                  <stop offset=".55" stopColor="#fff" stopOpacity="0" />
                  <stop offset="1" stopColor="#000" stopOpacity=".22" />
                </linearGradient>
              </defs>
              <Flat side="front" s={s} text={text} style={style} />
              <Flat side="back" s={s} text={text} style={style} />
              {!narrow && (
                <>
                  <text x="200" y="420" textAnchor="middle" className="jl__cap">{t(dict.lab.front)}</text>
                  <text x="620" y="420" textAnchor="middle" className="jl__cap">{t(dict.lab.back)}</text>
                </>
              )}
            </svg>
            {narrow && (
              <div className="seg seg--center" role="group">
                <button aria-pressed={view === "front"} onClick={() => setView("front")}>{t(dict.lab.front)}</button>
                <button aria-pressed={view === "back"} onClick={() => setView("back")}>{t(dict.lab.back)}</button>
              </div>
            )}
          </div>

          <div className="jl__panel">
            <Swatches label={t(dict.lab.body)} list={FABRICS} value={s.body} onPick={(x) => setS({ ...s, body: x.c })} />
            <Swatches label={t(dict.lab.sleeves)} list={FABRICS} value={s.sleeves} onPick={(x) => setS({ ...s, sleeves: x.c })} />
            <Swatches label={t(dict.lab.collar)} list={FABRICS} value={s.collar} onPick={(x) => setS({ ...s, collar: x.c })} />
            <Swatches label={t(dict.lab.thread)} list={THREADS} value={s.thread} onPick={(x) => setS({ ...s, thread: x.c })} />
            <div className="field">
              <label htmlFor="jl-text">{t(dict.lab.text)} <span className="field__count">{text.length}/16</span></label>
              <input id="jl-text" value={text} maxLength={16} placeholder={t(dict.lab.textPh)} onChange={(e) => setText(e.target.value)} onFocus={() => setView("back")} autoComplete="off" />
            </div>
            <div className="sw">
              <p className="sw__label">{t(dict.lab.style)}</p>
              <div className="seg" role="group" aria-label={t(dict.lab.style)}>
                <button aria-pressed={style === "block"} onClick={() => setStyle("block")}>{t(dict.lab.block)}</button>
                <button aria-pressed={style === "script"} onClick={() => setStyle("script")} className="seg__script">{t(dict.lab.script)}</button>
              </div>
            </div>
            <div className="jl__actions">
              <button className="btn btn--line" onClick={shuffle}>{t(dict.lab.random)}</button>
              <button className="btn btn--gold" onClick={use} data-cursor="Lock in">{t(dict.lab.use)}</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
