import { useState } from "react";
import { useI18n, dict } from "../lib/i18n";
import Lines from "./Lines";

export default function Faq() {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq__grid">
        <Lines className="display h2" id="faq-title" lines={[t(dict.faq.title)]} />
        <div className="faq__list">
          {dict.faq.items.map((it, i) => {
            const on = open === i;
            return (
              <div className={`faq__item ${on ? "is-open" : ""}`} key={i}>
                <h3>
                  <button aria-expanded={on} aria-controls={`faq-${i}`} id={`faq-b-${i}`} onClick={() => setOpen(on ? null : i)}>
                    <span>{t(it.q)}</span>
                    <i aria-hidden="true" />
                  </button>
                </h3>
                <div className="faq__a" id={`faq-${i}`} role="region" aria-labelledby={`faq-b-${i}`}>
                  <div><p>{t(it.a)}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
