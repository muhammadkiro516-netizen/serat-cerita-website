import { useEffect, useRef, useState } from "react";
import { useI18n, dict } from "../lib/i18n";
import { gsap, ScrollTrigger, reducedMotion, scrollToId } from "../lib/scroll";
import type { FabricHandle } from "../lib/fabric";

export default function Hero({ ready }: { ready: boolean }) {
  const { t } = useI18n();
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const fabric = useRef<FabricHandle | null>(null);
  const [glFailed, setGlFailed] = useState(false);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  // boot the WebGL fabric (three.js is split into its own chunk)
  useEffect(() => {
    let alive = true;
    import("../lib/fabric").then(({ createFabric }) => {
      if (!alive || !canvas.current) return;
      const f = createFabric(canvas.current, { reduced: reducedMotion() });
      if (!f) { setGlFailed(true); return; }
      fabric.current = f;
      if (readyRef.current) f.reveal();
    }).catch(() => setGlFailed(true));
    return () => { alive = false; fabric.current?.dispose(); fabric.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // On narrow screens, fit the monogram into the free space between the navbar and the kicker text
  useEffect(() => {
    const fit = () => {
      const f = fabric.current, sec = section.current;
      if (!f || !sec) return;
      const W = sec.clientWidth, Hh = sec.clientHeight;
      if (W >= 900 && W / Hh > 1.2) { f.setLogoArea(null); return; }
      const kicker = sec.querySelector<HTMLElement>(".hero__kicker");
      const nav = document.querySelector<HTMLElement>(".nav__bar");
      if (!kicker) return;
      const secTop = sec.getBoundingClientRect().top;
      const top = (nav ? nav.getBoundingClientRect().bottom - secTop : 80) + 18;
      const bottom = kicker.getBoundingClientRect().top - secTop - 18;
      const avail = Math.max(60, bottom - top);
      const size = Math.min(avail, W * 0.62, 420);
      const cxPx = W >= 900 ? W * 0.72 : W / 2;
      f.setLogoArea({ cx: cxPx / W, cy: (top + avail / 2) / Hh, h: size / Hh });
    };
    let w = window.innerWidth;
    const onResize = () => { if (Math.abs(window.innerWidth - w) > 1) { w = window.innerWidth; fit(); } };
    const id = window.setInterval(() => { if (fabric.current) { fit(); window.clearInterval(id); } }, 100);
    const t = window.setTimeout(fit, 1200); // after fonts settle
    (document as any).fonts?.ready?.then(fit);
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", fit);
    return () => { window.clearInterval(id); window.clearTimeout(t); window.removeEventListener("resize", onResize); window.removeEventListener("orientationchange", fit); };
  }, []);

  useEffect(() => {
    if (!ready) return;
    fabric.current?.reveal();
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.15 });
      tl.fromTo(".hero__title .ln > span", { yPercent: 110 }, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.1 })
        .fromTo(".hero__kicker, .hero__sub, .hero__ctas > *, .hero__hint, .hero__scroll", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.06 }, 0.45);
      ScrollTrigger.create({
        trigger: section.current, start: "top top", end: "bottom top", scrub: true,
        onUpdate: (s) => fabric.current?.setScroll(s.progress),
      });
      gsap.to(".hero__content", {
        yPercent: -18, opacity: 0.1, ease: "none",
        scrollTrigger: { trigger: section.current, start: "top top", end: "bottom top", scrub: true },
      });
    }, section);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section className={`hero ${glFailed ? "hero--flat" : ""}`} id="top" ref={section} aria-labelledby="hero-title">
      <div className="hero__canvas" ref={canvas} aria-hidden="true" />
      <div className="hero__shade" aria-hidden="true" />
      <div className="hero__content wrap">
        <p className="hero__kicker">{t(dict.hero.kicker)}</p>
        <h1 className="hero__title" id="hero-title">
          <span className="ln"><span>{t(dict.hero.l1)}</span></span>
          <span className="ln"><span>{t(dict.hero.l2)}</span></span>
        </h1>
        <div className="hero__foot">
          <p className="hero__sub">{t(dict.hero.sub)}</p>
          <div className="hero__ctas">
            <button className="btn btn--gold" onClick={() => scrollToId("brief")} data-cursor="Let's cook">{t(dict.hero.primary)}</button>
            <button className="btn btn--line" onClick={() => scrollToId("work")}>{t(dict.hero.secondary)}</button>
          </div>
        </div>
      </div>
      <p className="hero__hint" aria-hidden="true">{t(dict.hero.drag)}</p>
      <div className="hero__scroll" aria-hidden="true"><span>{t(dict.hero.scroll)}</span><i /></div>
    </section>
  );
}
