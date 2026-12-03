import { useEffect, useRef, useState, type ReactNode } from "react";
import { useI18n, dict } from "../lib/i18n";
import {
  useBrief, PRODUCTS, PURPOSES, DECOS, FABRICS, DESIGNS, buildMessage, waLink, mailLink, formatDate,
} from "../lib/brief";
import { useToast, copyText } from "../lib/toast";
import { gsap, reducedMotion } from "../lib/scroll";
import type { L } from "../data/projects";
import Lines from "./Lines";
import Logo from "./Logo";

type Opt = { key: string; label: L };

function Chips({ opts, value, multi, onChange, label }: { opts: Opt[]; value: string[]; multi?: boolean; onChange: (v: string[]) => void; label: string }) {
  const { t } = useI18n();
  return (
    <div className="chips chips--wrap" role={multi ? "group" : "radiogroup"} aria-label={label}>
      {opts.map((o) => {
        const on = value.includes(o.key);
        const toggle = () => {
          if (multi) onChange(on ? value.filter((v) => v !== o.key) : [...value, o.key]);
          else onChange(on ? [] : [o.key]);
        };
        return multi ? (
          <button key={o.key} type="button" className="chip" aria-pressed={on} onClick={toggle}>{t(o.label)}</button>
        ) : (
          <button key={o.key} type="button" className="chip" role="radio" aria-checked={on} onClick={toggle}>{t(o.label)}</button>
        );
      })}
    </div>
  );
}

const Q = ({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) => (
  <fieldset className="q">
    <legend className="q__t">{title}</legend>
    {hint && <p className="q__h">{hint}</p>}
    {children}
  </fieldset>
);

// log scale slider: 0..100 -> 1..1000
const toQty = (v: number) => Math.max(1, Math.round(Math.pow(10, (v / 100) * 3)));
const toSlider = (q: number) => Math.round((Math.log10(Math.max(1, Math.min(1000, q))) / 3) * 100);

export default function Brief() {
  const { t, lang } = useI18n();
  const { data: d, set, reset, step, setStep } = useBrief();
  const toast = useToast();
  const [err, setErr] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const steps = dict.brief.steps;
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  useEffect(() => {
    setErr("");
    if (reducedMotion() || !panel.current) return;
    gsap.fromTo(panel.current, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" });
  }, [step]);

  const validate = (s: number) => {
    if (s === 0 && d.products.length === 0) return t(dict.brief.errProduct);
    if (s === 1 && (!d.qty || d.qty < 1)) return t(dict.brief.errQty);
    if (s === 3) {
      if (!d.name.trim()) return t(dict.brief.errName);
      if (d.phone.trim() && d.phone.replace(/\D/g, "").length < 9) return t(dict.brief.errPhone);
    }
    return "";
  };
  const goto = (s: number) => {
    if (s > step) {
      for (let i = step; i < s; i++) {
        const e = validate(i);
        if (e) { setStep(i); setErr(e); return; }
      }
    }
    setStep(s);
  };

  const msg = buildMessage(d, lang);
  const subject = `${lang === "id" ? "Brief project" : "Project brief"} ${d.id}${d.name ? `, ${d.name}` : ""}`;

  const sendMail = () => { window.location.href = mailLink(subject, msg); toast(t(dict.brief.sentMail)); };
  const copy = async () => { if (await copyText(msg)) toast(t(dict.brief.copied)); };
  const download = () => {
    const url = URL.createObjectURL(new Blob([msg], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `${d.id}.txt`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(t(dict.brief.downloaded));
  };

  const lbl = (opts: Opt[], keys: string[]) => keys.map((k) => opts.find((o) => o.key === k)?.label[lang]).filter(Boolean).join(", ");
  const none = t(dict.brief.notSet);
  const tagRows: [string, string][] = [
    [t(dict.brief.steps[0]), lbl(PRODUCTS, d.products) || none],
    [t(dict.brief.purpose), lbl(PURPOSES, d.purpose ? [d.purpose] : []) || none],
    [t(dict.brief.steps[1]), `${d.qty} ${t(dict.brief.pcs)}`],
    [t(dict.brief.deadline), d.deadline ? formatDate(d.deadline, lang) : none],
    [t(dict.brief.deco), lbl(DECOS, d.deco) || none],
    [t(dict.brief.fabric), lbl(FABRICS, d.fabric ? [d.fabric] : []) || none],
    [t(dict.brief.design), lbl(DESIGNS, d.design ? [d.design] : []) || none],
    [t(dict.brief.name), [d.name, d.org].filter(Boolean).join(", ") || none],
  ];

  return (
    <section className="brief" id="brief" aria-labelledby="brief-title">
      <div className="wrap brief__grid">
        <div className="brief__intro">
          <Lines className="display h2" id="brief-title" lines={[t(dict.brief.title)]} />
          <p className="lead" data-reveal="rise">{t(dict.brief.lead)}</p>
          <ol className="brief__rail">
            {steps.map((s, i) => (
              <li key={i}>
                <button
                  type="button"
                  className={`${i === step ? "is-on" : ""} ${i < step ? "is-done" : ""}`}
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => goto(i)}
                >
                  <span className="brief__n">{String(i + 1).padStart(2, "0")}</span>
                  {t(s)}
                </button>
              </li>
            ))}
          </ol>
          <p className="brief__saved"><i aria-hidden="true" />{t(dict.brief.saved)}</p>
        </div>

        <div className="brief__card">
          <div className="brief__bar" aria-hidden="true"><span style={{ transform: `scaleX(${(step + 1) / steps.length})` }} /></div>
          <div className="brief__panel" ref={panel}>
            {step === 0 && (
              <>
                <Q title={t(dict.brief.q1)} hint={t(dict.brief.q1h)}>
                  <Chips multi opts={PRODUCTS} value={d.products} onChange={(v) => set({ products: v })} label={t(dict.brief.q1)} />
                </Q>
                <Q title={t(dict.brief.purpose)}>
                  <Chips opts={PURPOSES} value={d.purpose ? [d.purpose] : []} onChange={(v) => set({ purpose: v[0] ?? "" })} label={t(dict.brief.purpose)} />
                </Q>
              </>
            )}

            {step === 1 && (
              <>
                <Q title={t(dict.brief.q2)} hint={t(dict.brief.q2h)}>
                  <div className="qty">
                    <div className="qty__big">
                      <input
                        type="number" inputMode="numeric" min={1} max={100000} aria-label={t(dict.brief.q2)}
                        value={d.qty || ""} onChange={(e) => set({ qty: Math.max(0, Math.floor(Number(e.target.value))) })}
                      />
                      <span>{t(dict.brief.pcs)}</span>
                    </div>
                    <input
                      type="range" min={0} max={100} value={toSlider(d.qty)} aria-label={t(dict.brief.q2)}
                      onChange={(e) => set({ qty: toQty(Number(e.target.value)) })}
                      className="range" style={{ ["--p" as string]: `${toSlider(d.qty)}%` }}
                    />
                    <div className="qty__presets">
                      {[1, 12, 24, 50, 100, 250, 500].map((n) => (
                        <button type="button" key={n} className="chip chip--sm" aria-pressed={d.qty === n} onClick={() => set({ qty: n })}>{n}</button>
                      ))}
                    </div>
                  </div>
                </Q>
                <Q title={t(dict.brief.deadline)} hint={t(dict.brief.deadlineH)}>
                  <div className="field field--date">
                    <input type="date" min={today} value={d.deadline} onChange={(e) => set({ deadline: e.target.value })} aria-label={t(dict.brief.deadline)} />
                    {d.deadline && <button type="button" className="link" onClick={() => set({ deadline: "" })}>{t(dict.brief.remove)}</button>}
                  </div>
                </Q>
              </>
            )}

            {step === 2 && (
              <>
                <Q title={t(dict.brief.deco)}>
                  <Chips multi opts={DECOS} value={d.deco} onChange={(v) => set({ deco: v })} label={t(dict.brief.deco)} />
                </Q>
                <Q title={t(dict.brief.fabric)}>
                  <Chips opts={FABRICS} value={d.fabric ? [d.fabric] : []} onChange={(v) => set({ fabric: v[0] ?? "" })} label={t(dict.brief.fabric)} />
                </Q>
                <Q title={t(dict.brief.design)}>
                  <Chips opts={DESIGNS} value={d.design ? [d.design] : []} onChange={(v) => set({ design: v[0] ?? "" })} label={t(dict.brief.design)} />
                </Q>
                {(d.lab || d.ref) && (
                  <div className="attach">
                    {d.lab && (
                      <div className="attach__item">
                        <span className="attach__dots" aria-hidden="true">
                          {[d.lab.body, d.lab.sleeves, d.lab.collar, d.lab.thread].map((c, i) => <i key={i} style={{ background: c }} />)}
                        </span>
                        <span><strong>{t(dict.brief.labAttached)}</strong>{d.lab.text ? ` "${d.lab.text}"` : ""}</span>
                        <button type="button" className="link" onClick={() => set({ lab: null })}>{t(dict.brief.remove)}</button>
                      </div>
                    )}
                    {d.ref && (
                      <div className="attach__item">
                        <span className="attach__ref" aria-hidden="true">Ref</span>
                        <span>{d.ref}</span>
                        <button type="button" className="link" onClick={() => set({ ref: null })}>{t(dict.brief.remove)}</button>
                      </div>
                    )}
                  </div>
                )}
                <div className="field">
                  <label htmlFor="b-notes">{t(dict.brief.notes)} <span className="field__opt">{t(dict.brief.optional)}</span></label>
                  <textarea id="b-notes" rows={4} value={d.notes} placeholder={t(dict.brief.notesPh)} onChange={(e) => set({ notes: e.target.value })} />
                </div>
              </>
            )}

            {step === 3 && (
              <Q title={t(dict.brief.q4)}>
                <div className="fields">
                  <div className="field">
                    <label htmlFor="b-name">{t(dict.brief.name)}</label>
                    <input id="b-name" autoComplete="name" value={d.name} onChange={(e) => set({ name: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="b-org">{t(dict.brief.org)} <span className="field__opt">{t(dict.brief.optional)}</span></label>
                    <input id="b-org" autoComplete="organization" value={d.org} placeholder={t(dict.brief.orgPh)} onChange={(e) => set({ org: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="b-phone">{t(dict.brief.phone)} <span className="field__opt">{t(dict.brief.optional)}</span></label>
                    <input id="b-phone" type="tel" inputMode="tel" autoComplete="tel" value={d.phone} placeholder="+62 8xx xxxx xxxx" onChange={(e) => set({ phone: e.target.value })} />
                  </div>
                </div>
              </Q>
            )}

            {step === 4 && (
              <div className="review">
                <div className="review__head">
                  <h3 className="q__t">{t(dict.brief.q5)}</h3>
                  <p className="q__h">{t(dict.brief.q5h)}</p>
                </div>
                <div className="review__grid">
                  <div className="tag" aria-label={`${t(dict.brief.id)} ${d.id}`}>
                    <span className="tag__hole" aria-hidden="true" />
                    <span className="tag__string" aria-hidden="true" />
                    <div className="tag__top">
                      <Logo className="tag__logo" />
                      <div>
                        <p className="tag__brand">Serat Cerita</p>
                        <p className="tag__id">{d.id}</p>
                      </div>
                    </div>
                    <dl className="tag__rows">
                      {tagRows.map(([k, v]) => (
                        <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                      ))}
                    </dl>
                    {d.lab && (
                      <p className="tag__lab">
                        <span className="attach__dots">{[d.lab.body, d.lab.sleeves, d.lab.collar, d.lab.thread].map((c, i) => <i key={i} style={{ background: c }} />)}</span>
                        {d.lab.text || t(dict.brief.labAttached)}
                      </p>
                    )}
                  </div>
                  <div className="review__actions">
                    <a className="btn btn--gold btn--wide" href={waLink(msg)} target="_blank" rel="noopener" onClick={() => toast(t(dict.brief.sentWa))}>
                      <WaIcon />{t(dict.brief.sendWa)}
                    </a>
                    <button type="button" className="btn btn--line btn--wide" onClick={sendMail}>{t(dict.brief.sendMail)}</button>
                    <div className="review__minor">
                      <button type="button" className="link" onClick={copy}>{t(dict.brief.copy)}</button>
                      <button type="button" className="link" onClick={download}>{t(dict.brief.download)}</button>
                      <button type="button" className="link" onClick={() => { reset(); toast(t(dict.brief.resetDone)); }}>{t(dict.brief.reset)}</button>
                    </div>
                    <details className="review__raw">
                      <summary>{lang === "id" ? "Lihat isi pesan" : "Peek the message"}</summary>
                      <pre>{msg}</pre>
                    </details>
                  </div>
                </div>
              </div>
            )}
          </div>

          {err && <p className="brief__err" role="alert">{err}</p>}

          <div className="brief__foot">
            <button type="button" className="btn btn--ghost" onClick={() => goto(step - 1)} disabled={step === 0}>{t(dict.brief.back)}</button>
            {step < 4 && (
              <button type="button" className="btn btn--gold" onClick={() => goto(step + 1)}>
                {step === 3 ? t(dict.brief.review) : t(dict.brief.next)}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export const WaIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
  </svg>
);
