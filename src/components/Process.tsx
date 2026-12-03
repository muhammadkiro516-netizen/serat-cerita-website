import { useLayoutEffect, useRef, useState } from "react";
import { useI18n, dict } from "../lib/i18n";
import { gsap, ScrollTrigger, reducedMotion } from "../lib/scroll";
import Lines from "./Lines";

export default function Process() {
  const { t } = useI18n();
  const [active, setActive] = useState(0);
  const section = useRef<HTMLElement>(null);
  const steps = dict.process.steps;

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (!reducedMotion()) {
        gsap.fromTo(".proc__thread i", { scaleY: 0 }, {
          scaleY: 1, ease: "none",
          scrollTrigger: { trigger: ".proc__list", start: "top 60%", end: "bottom 60%", scrub: true },
        });
      }
      gsap.utils.toArray<HTMLElement>(".proc__step").forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el, start: "top 62%", end: "bottom 62%",
          onToggle: (s) => { if (s.isActive) setActive(i); },
        });
      });
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section className="proc" id="process" ref={section} aria-labelledby="proc-title">
      <div className="wrap proc__grid">
        <div className="proc__side">
          <div className="proc__sticky">
            <Lines className="display h2" id="proc-title" lines={[t(dict.process.title)]} />
            <p className="lead" data-reveal="rise">{t(dict.process.lead)}</p>
            <p className="proc__counter" aria-hidden="true">
              <span key={active} className="proc__cur">{String(active + 1).padStart(2, "0")}</span>
              <span className="proc__tot">/ {String(steps.length).padStart(2, "0")}</span>
            </p>
          </div>
        </div>
        <ol className="proc__list">
          <span className="proc__thread" aria-hidden="true"><i /></span>
          {steps.map((s, i) => (
            <li className={`proc__step ${i <= active ? "is-done" : ""} ${i === active ? "is-on" : ""}`} key={i}>
              <span className="proc__knot" aria-hidden="true" />
              <span className="proc__n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{t(s.t)}</h3>
              <p>{t(s.d)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
