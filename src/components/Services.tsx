import { useEffect, useRef, useState } from "react";
import { useI18n, dict } from "../lib/i18n";
import { gsap } from "../lib/scroll";
import Lines from "./Lines";

const IMGS = [
  "img/projects/navy-front-cut.webp",
  "img/projects/civil-front-cut.webp",
  "img/projects/p004-front-cut.webp",
  null,
  null,
];

export default function Services() {
  const { t } = useI18n();
  const [hover, setHover] = useState<number | null>(null);
  const float = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = float.current!;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
    const rTo = gsap.quickTo(el, "rotation", { duration: 0.8, ease: "power3" });
    let lx = 0;
    const move = (e: PointerEvent) => {
      xTo(e.clientX); yTo(e.clientY);
      rTo(Math.max(-12, Math.min(12, (e.clientX - lx) * 0.6))); lx = e.clientX;
    };
    const ul = list.current!;
    ul.addEventListener("pointermove", move);
    return () => ul.removeEventListener("pointermove", move);
  }, []);

  return (
    <section className="svc" aria-labelledby="svc-title">
      <div className="wrap">
        <div className="svc__head">
          <Lines className="display h2" id="svc-title" lines={[t(dict.services.title)]} />
          <p className="lead" data-reveal="rise">{t(dict.services.lead)}</p>
        </div>
        <ul className="svc__list" ref={list} onPointerLeave={() => setHover(null)}>
          {dict.services.items.map((it, i) => (
            <li key={i} className={`svc__row ${hover === i ? "is-on" : ""} ${hover !== null && hover !== i ? "is-dim" : ""}`}
                onPointerEnter={() => setHover(i)}>
              <span className="svc__name">{t(it.name)}</span>
              <span className="svc__note">{t(it.note)}</span>
              {IMGS[i] && <img className="svc__thumb" src={IMGS[i]!} alt="" loading="lazy" />}
            </li>
          ))}
        </ul>
        <div className="svc__for">
          <p className="svc__forT">{t(dict.services.forTitle)}</p>
          <ul>
            {dict.services.for.map((f, i) => <li key={i} className="label">{t(f)}</li>)}
          </ul>
        </div>
      </div>
      <div className={`svc__float ${hover !== null ? "is-on" : ""}`} ref={float} aria-hidden="true">
        {IMGS.map((src, i) =>
          src ? <img key={i} src={src} alt="" className={hover === i ? "is-on" : ""} /> : (
            <span key={i} className={`svc__empty ${hover === i ? "is-on" : ""}`}>{t(dict.services.noImage)}</span>
          )
        )}
      </div>
    </section>
  );
}
