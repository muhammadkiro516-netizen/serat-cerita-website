import { useLayoutEffect, useRef } from "react";
import { useI18n, dict } from "../lib/i18n";
import { gsap, reducedMotion } from "../lib/scroll";
import Lines from "./Lines";

export default function Manifesto() {
  const { t, lang } = useI18n();
  const body = useRef<HTMLParagraphElement>(null);
  const words = t(dict.manifesto.body).split(" ");

  useLayoutEffect(() => {
    if (reducedMotion() || !body.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".studio__body .w", { opacity: 0.16 }, {
        opacity: 1, ease: "none", stagger: 0.05,
        scrollTrigger: { trigger: body.current, start: "top 80%", end: "bottom 45%", scrub: true },
      });
    }, body);
    return () => ctx.revert();
  }, [lang]);

  return (
    <section className="studio" id="studio" aria-labelledby="studio-title">
      <div className="wrap studio__grid">
        <div className="studio__head">
          <p className="script studio__script" data-reveal="rise">{t(dict.manifesto.script)}</p>
          <Lines className="display studio__title" id="studio-title" lines={[t(dict.manifesto.tag)]} />
        </div>
        <p className="studio__body" ref={body}>
          {words.map((w, i) => (
            <span className="w" key={`${lang}-${i}`}>{w} </span>
          ))}
        </p>
      </div>
      <div className="wrap">
        <span className="stitch" data-reveal="stitch" aria-hidden="true" />
        <dl className="facts">
          {dict.manifesto.facts.map((f, i) => (
            <div className="fact" key={i} data-reveal="rise" data-delay={i * 0.08}>
              <dt>{t(f.k)}</dt>
              <dd>{t(f.v)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
