import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n, dict } from "../lib/i18n";
import { projects } from "../data/projects";
import { lockScroll, scrollToId, gsap, reducedMotion } from "../lib/scroll";
import { useBrief } from "../lib/brief";
import { useToast } from "../lib/toast";
import Lightbox from "./Lightbox";

const catToProduct: Record<string, string> = { jaket: "jacket", kemeja: "shirt", kaos: "tee" };

export default function ProjectModal({ slug, onClose, onNavigate }: { slug: string | null; onClose: () => void; onNavigate: (s: string) => void }) {
  const { t, lang } = useI18n();
  const brief = useBrief();
  const toast = useToast();
  const [side, setSide] = useState<"front" | "back">("front");
  const [lb, setLb] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const idx = projects.findIndex((p) => p.slug === slug);
  const p = idx >= 0 ? projects[idx] : null;
  const prev = p ? projects[(idx - 1 + projects.length) % projects.length] : null;
  const next = p ? projects[(idx + 1) % projects.length] : null;

  useEffect(() => {
    if (!p) return;
    lastFocus.current = (document.activeElement as HTMLElement) ?? null;
    lockScroll(true);
    setSide("front");
    setLb(null);
    scroller.current?.scrollTo({ top: 0 });
    requestAnimationFrame(() => closeBtn.current?.focus({ preventScroll: true }));
    if (!reducedMotion()) {
      gsap.fromTo(root.current, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.inOut" });
      gsap.fromTo(".pm__anim", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.06, delay: 0.35 });
    }
    return () => { lockScroll(false); };
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!p) return;
    const onKey = (e: KeyboardEvent) => {
      if (lb !== null) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab" && root.current) {
        const f = root.current.querySelectorAll<HTMLElement>("button, a[href], input, [tabindex]:not([tabindex='-1'])");
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }); // re-bind each render so lb/p are fresh

  if (!p) return null;

  function close() {
    onClose();
    lastFocus.current?.focus?.({ preventScroll: true });
  }

  const makeLikeThis = () => {
    const prod = catToProduct[p.category];
    brief.set({
      products: Array.from(new Set([...brief.data.products, prod])),
      ref: `${p.number ? `Project ${p.number}, ` : ""}${t(p.title)} (${p.client})`,
    });
    brief.setStep(0);
    toast(lang === "id" ? "Referensi project masuk ke brief" : "Project added to your brief as a ref");
    onClose();
    setTimeout(() => scrollToId("brief"), 120);
  };

  const hasFlip = !!(p.front && p.back);
  const catLabel = t(dict.work[p.category]);

  return createPortal(
    <div className="pm" ref={root} role="dialog" aria-modal="true" aria-labelledby="pm-title" style={{ ["--tone" as string]: p.tone }} data-lenis-prevent>
      <div className="pm__top">
        <span className="label">{p.number ? `${t(dict.work.project)} ${p.number}` : t(dict.work.studio)}</span>
        <button className="pm__close" ref={closeBtn} onClick={close} data-cursor={t(dict.modal.close)}>
          {t(dict.modal.close)}
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </div>
      <div className="pm__scroll" ref={scroller}>
        <div className="pm__grid">
          <div className="pm__viewer pm__anim">
            <button
              className={`flip ${side === "back" ? "is-back" : ""} ${p.coverCut ? "is-cut" : ""}`}
              onClick={() => hasFlip && setSide((s) => (s === "front" ? "back" : "front"))}
              aria-label={hasFlip ? t(dict.modal.flipHint) : t(p.title)}
              data-cursor={hasFlip ? "Flip" : undefined}
            >
              <span className="flip__inner">
                <span className="flip__face flip__front"><img src={p.front ?? p.cover} alt={`${t(p.title)}, ${t(dict.modal.front)}`} /></span>
                {hasFlip && <span className="flip__face flip__back"><img src={p.back} alt={`${t(p.title)}, ${t(dict.modal.back)}`} /></span>}
              </span>
            </button>
            {hasFlip && (
              <div className="seg" role="group" aria-label={t(dict.modal.flipHint)}>
                <button aria-pressed={side === "front"} onClick={() => setSide("front")}>{t(dict.modal.front)}</button>
                <button aria-pressed={side === "back"} onClick={() => setSide("back")}>{t(dict.modal.back)}</button>
              </div>
            )}
          </div>

          <div className="pm__info">
            <h2 className="display pm__title pm__anim" id="pm-title">{t(p.title)}</h2>
            <dl className="pm__dl pm__anim">
              <div><dt>{t(dict.modal.client)}</dt><dd>{p.client}</dd></div>
              <div><dt>{t(dict.modal.category)}</dt><dd>{catLabel}</dd></div>
              <div><dt>{t(dict.modal.status)}</dt><dd>{t(p.status)}</dd></div>
            </dl>
            <p className="pm__summary pm__anim">{t(p.summary)}</p>
            <h3 className="pm__h3 pm__anim">{t(dict.modal.details)}</h3>
            <ul className="pm__details pm__anim">
              {p.details.map((d, i) => <li key={i}>{t(d)}</li>)}
            </ul>
            <button className="btn btn--gold pm__anim" onClick={makeLikeThis}>{t(dict.modal.similar)}</button>
          </div>
        </div>

        <div className="pm__gallery">
          <h3 className="pm__h3">{t(dict.modal.gallery)}</h3>
          <div className="pm__shots">
            {p.shots.map((s, i) => (
              <button key={s.src} className={`shot shot--${s.kind}`} onClick={() => setLb(i)} data-cursor="Zoom">
                <img src={s.src} alt={t(s.alt)} decoding="async" />
              </button>
            ))}
          </div>
        </div>

        <nav className="pm__nav" aria-label="Projects">
          {prev && (
            <button onClick={() => onNavigate(prev.slug)}>
              <small>{t(dict.modal.prev)}</small>
              <span>{t(prev.title)}</span>
            </button>
          )}
          {next && (
            <button onClick={() => onNavigate(next.slug)} className="is-next">
              <small>{t(dict.modal.next)}</small>
              <span>{t(next.title)}</span>
            </button>
          )}
        </nav>
      </div>
      {lb !== null && (
        <Lightbox
          items={p.shots.map((s) => ({ src: s.src, alt: t(s.alt) }))}
          index={lb}
          onIndex={setLb}
          onClose={() => setLb(null)}
        />
      )}
    </div>,
    document.body
  );
}
