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
    let last = window.scrollY, v = 0, raf = 0, x = 0, dir = -1;
    const loop = () => {
      const y = window.scrollY;
      const dy = y - last; last = y;
      if (dy !== 0) dir = dy > 0 ? -1 : 1;
      v += (Math.min(Math.abs(dy), 60) * 0.06 - v) * 0.08;
      x += dir * (0.6 + v * 3);
      const w = el.scrollWidth / 2;
      if (x <= -w) x += w;
      if (x > 0) x -= w;
      el.style.transform = `translate3d(${x}px,0,0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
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
