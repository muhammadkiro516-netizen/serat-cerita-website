import { useEffect, useRef } from "react";
import { useI18n, dict } from "../lib/i18n";
import { reducedMotion } from "../lib/scroll";

const Cross = () => (
  <svg className="mq__x" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export default function Marquee() {
  const { t } = useI18n();
  const track = useRef<HTMLDivElement>(null);

  // speed reacts to scroll velocity
  useEffect(() => {
    if (reducedMotion()) return;
    const el = track.current!;
    let half = 0;
    const onResize = () => { half = 0; };
    window.addEventListener("resize", onResize);
    let last = window.scrollY, v = 0, raf = 0, x = 0, dir = -1, on = true;
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on) { cancelAnimationFrame(raf); last = window.scrollY; raf = requestAnimationFrame(loop); }
    });
    const loop = () => {
      if (!on) return;
      const y = window.scrollY;
      const dy = y - last; last = y;
      if (dy !== 0) dir = dy > 0 ? -1 : 1;
      v += (Math.min(Math.abs(dy), 60) * 0.06 - v) * 0.08;
      x += dir * (0.6 + v * 3);
      const w = half || (half = el.scrollWidth / 2);
      if (x <= -w) x += w;
      if (x > 0) x -= w;
      el.style.transform = `translate3d(${x}px,0,0)`;
      raf = requestAnimationFrame(loop);
    };
    io.observe(el);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", onResize); };
  }, []);

  const items = dict.marquee.map((m) => t(m));
  const row = (
    <>
      {items.map((s, i) => (
        <span className="mq__item" key={i}>{s}<Cross /></span>
      ))}
    </>
  );
  return (
    <div className="mq" aria-label={items.join(", ")}>
      <div className="mq__track" ref={track} aria-hidden="true">{row}{row}</div>
    </div>
  );
}
