import { useEffect, useRef, useState } from "react";
import { LOGO_PATH, LOGO_VIEWBOX } from "../lib/logo";
import { gsap, reducedMotion, lockScroll } from "../lib/scroll";
import { useI18n, dict } from "../lib/i18n";

export default function Preloader({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const fill = useRef<SVGPathElement>(null);
  const [count, setCount] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const done = () => { lockScroll(false); setGone(true); };
    if (reducedMotion()) { onDone(); done(); return; }
    lockScroll(true);
    window.scrollTo(0, 0);
    const p = path.current!;
    const len = p.getTotalLength();
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = `${len}`;
    const counter = { v: 0 };
    const fontsReady = (document as any).fonts?.ready ?? Promise.resolve();
    const tl = gsap.timeline({ paused: true });
    tl.to(p, { strokeDashoffset: 0, duration: 1.7, ease: "power2.inOut" }, 0)
      .to(counter, { v: 100, duration: 1.7, ease: "power2.inOut", onUpdate: () => setCount(Math.round(counter.v)) }, 0)
      .to(fill.current, { opacity: 1, duration: 0.5, ease: "power1.out" }, 1.35)
      .to(p, { opacity: 0, duration: 0.4 }, 1.6)
      .add(() => onDone(), 1.95)
      .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.05, ease: "expo.inOut" }, 1.95)
      .to(".pre__mark", { y: -60, opacity: 0, duration: 0.7, ease: "power3.in" }, 1.9)
      .add(done);
    let started = false;
    const start = () => { if (!started) { started = true; tl.play(); } };
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1200))]).then(start);
    return () => { tl.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;
  return (
    <div className="pre" ref={root} aria-hidden="true">
      <div className="pre__mark">
        <svg viewBox={LOGO_VIEWBOX} className="pre__logo">
          <path ref={fill} d={LOGO_PATH} fillRule="evenodd" className="pre__fill" />
          <path ref={path} d={LOGO_PATH} fillRule="evenodd" className="pre__stroke" />
        </svg>
      </div>
      <div className="pre__foot">
        <span>{t(dict.common.loading)}</span>
        <span className="pre__count">{String(count).padStart(3, "0")}</span>
      </div>
    </div>
  );
}
