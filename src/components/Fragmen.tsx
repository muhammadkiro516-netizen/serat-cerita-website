import { useEffect, useRef, useState } from "react";
import { useI18n, dict } from "../lib/i18n";
import { fragmen } from "../data/projects";
import { gsap, reducedMotion } from "../lib/scroll";
import { useChat } from "./ChatComposer";

const STEPS = [
  { t: { id: "Kumpulkan", en: "Collect" }, d: { id: "Kain sisa dari produksi dan deadstock dikumpulkan, bukan dibuang.", en: "Leftover fabric from production and deadstock gets saved, not binned." } },
  { t: { id: "Pilah", en: "Sort" }, d: { id: "Dipilah berdasarkan warna, jenis, dan ukuran potongan.", en: "Sorted by colour, weight and how big each piece is." } },
  { t: { id: "Susun", en: "Piece" }, d: { id: "Potongan disusun jadi pola patchwork, jadi tiap produk punya pola berbeda.", en: "Cuts get pieced into a patchwork pattern, so every garment comes out different." } },
  { t: { id: "Ceritakan", en: "Tell" }, d: { id: "Setiap produk membawa cerita asal bahannya. One of one.", en: "Every piece carries the story of where its fabric came from. One of one." } },
];

export default function Fragmen() {
  const { t, lang } = useI18n();
  const [backs, setBacks] = useState<boolean[]>([false, false]);
  const strip = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const chat = useChat();

  // drag-to-scroll lookbook with inertia
  useEffect(() => {
    const el = strip.current!;
    let down = false, sx = 0, sl = 0, v = 0, lx = 0, raf = 0, moved = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return; // touch uses native scroll
      down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; lx = e.clientX; v = 0;
      cancelAnimationFrame(raf); el.classList.add("is-drag");
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 3) moved = true;
      el.scrollLeft = sl - dx; v = e.clientX - lx; lx = e.clientX;
    };
    const onUp = () => {
      if (!down) return;
      down = false; el.classList.remove("is-drag");
      const glide = () => { el.scrollLeft -= v; v *= 0.94; if (Math.abs(v) > 0.4) raf = requestAnimationFrame(glide); };
      raf = requestAnimationFrame(glide);
    };
    const onClick = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); } };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
      cancelAnimationFrame(raf);
    };
  }, []);

  // page colour shifts to sage while this section is in view
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".fr__scraps span", { y: (i) => 80 + i * 40, rotate: (i) => (i % 2 ? 14 : -10) }, {
        y: (i) => -60 - i * 30, rotate: (i) => (i % 2 ? -6 : 8), ease: "none",
        scrollTrigger: { trigger: section.current, start: "top bottom", end: "bottom top", scrub: true },
      });
    }, section);
    return () => ctx.revert();
  }, []);


  return (
    <section className="fr" id="fragmen" ref={section} aria-labelledby="fr-title">
      <div className="fr__scraps" aria-hidden="true"><span /><span /><span /></div>
      <div className="wrap">
        <div className="fr__head">
          <p className="fr__brand">Fragmen Series</p>
          <h2 className="fr__title" id="fr-title" data-reveal="title">
            <span className="ln"><span className="script fr__script">{t(dict.fragmen.script)}</span></span>
            <span className="ln"><span className="fr__block">{t(dict.fragmen.title)}</span></span>
          </h2>
          <p className="fr__lead" data-reveal="rise">{t(dict.fragmen.lead)}</p>
        </div>

        <div className="fr__products">
          {fragmen.products.map((p, i) => (
            <figure className="frp" key={p.name}>
              <button
                className={`frp__media ${backs[i] ? "is-back" : ""}`}
                onClick={() => setBacks((b) => b.map((v, j) => (j === i ? !v : v)))}
                aria-label={`${p.name}: ${t(backs[i] ? dict.fragmen.flipFront : dict.fragmen.flip)}`}
                data-cursor="Flip"
                data-reveal="cut"
              >
                <img src={p.front} alt={`${p.name}, front`} loading="lazy" />
                <img src={p.back} alt={`${p.name}, back`} loading="lazy" className="frp__back" />
              </button>
              <figcaption>
                <span className="frp__name">{p.name}</span>
                <span className="frp__flip">{t(backs[i] ? dict.fragmen.flipFront : dict.fragmen.flip)}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <ul className="fr__pillars">
          {dict.fragmen.pillars.map((pl, i) => (
            <li key={i} data-reveal="rise" data-delay={i * 0.08}>
              <h3>{t(pl.t)}</h3>
              <p>{t(pl.d)}</p>
            </li>
          ))}
        </ul>

        <div className="fr__how">
          <h3 className="fr__howT">{lang === "id" ? "Dari sisa kain jadi cerita" : "From scrap to story"}</h3>
          <ol>
            {STEPS.map((s, i) => (
              <li key={i} data-reveal="rise" data-delay={i * 0.06}>
                <span className="fr__howN">{String(i + 1).padStart(2, "0")}</span>
                <strong>{t(s.t)}</strong>
                <p>{t(s.d)}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="fr__look">
        <p className="wrap fr__lookT">{t(dict.fragmen.look)}</p>
        <div className="fr__strip" ref={strip} data-cursor="Drag">
          {fragmen.looks.map((src, i) => (
            <div className="fr__shot" key={src} style={{ ["--r" as string]: `${(i % 2 ? 1 : -1) * (1 + (i % 3))}deg` }}>
              <img src={src} alt={`Fragmen Series lookbook ${i + 1}`} loading="lazy" draggable={false} />
            </div>
          ))}
        </div>
        <div className="wrap fr__cta">
          <button className="btn btn--forest" onClick={() => chat("fragmen")}>
            {t(dict.fragmen.ask)}
          </button>
        </div>
      </div>
    </section>
  );
}
