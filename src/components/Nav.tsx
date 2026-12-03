import { useEffect, useRef, useState } from "react";
import { useI18n, dict } from "../lib/i18n";
import { scrollToId, scrollTop, lockScroll } from "../lib/scroll";
import Logo from "./Logo";
import Socials from "./Socials";
import { CONTACT } from "../data/projects";

const LINKS = [
  { id: "studio", label: dict.nav.studio },
  { id: "fragmen", label: dict.nav.fragmen },
  { id: "work", label: dict.nav.work },
  { id: "process", label: dict.nav.process },
  { id: "lab", label: dict.nav.lab },
  { id: "faq", label: dict.nav.faq },
];

export default function Nav() {
  const { t, lang, setLang } = useI18n();
  const [active, setActive] = useState("");
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const prog = useRef<HTMLSpanElement>(null);
  const scrolledRef = useRef(false);
  const hiddenRef = useRef(false);
  const linksRef = useRef<HTMLUListElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  // hide on scroll down, show on scroll up, stitch progress
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (prog.current) prog.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        // (max is read once per frame only)
        const sc = y > 40;
        if (sc !== scrolledRef.current) { scrolledRef.current = sc; setScrolled(sc); }
        if (Math.abs(y - last) > 6) {
          const h = y > last && y > 400;
          if (h !== hiddenRef.current) { hiddenRef.current = h; setHidden(h); }
          last = y;
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // active section
  useEffect(() => {
    const ids = [...LINKS.map((l) => l.id), "brief", "contact"];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // sliding pill under the active link
  useEffect(() => {
    const ul = linksRef.current, p = pill.current;
    if (!ul || !p) return;
    const a = ul.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!a) { p.style.opacity = "0"; return; }
    p.style.opacity = "1";
    p.style.width = `${a.offsetWidth}px`;
    p.style.transform = `translateX(${a.offsetLeft}px)`;
  }, [active, lang]);

  useEffect(() => {
    lockScroll(open);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    setTimeout(() => scrollToId(id), open ? 350 : 0);
  };

  return (
    <>
      <header className={`nav ${hidden && !open ? "is-hidden" : ""} ${scrolled ? "is-scrolled" : ""}`}>
        <div className="nav__bar">
          <button className="nav__brand" onClick={() => { setOpen(false); scrollTop(); }} aria-label="Serat Cerita, back to top">
            <span className="nav__mark"><Logo className="nav__logo" /></span>
            <span className="nav__word">Serat Cerita</span>
          </button>
          <nav aria-label="Main">
            <ul className="nav__links" ref={linksRef}>
              <span className="nav__pill" ref={pill} aria-hidden="true" />
              {LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    data-id={l.id}
                    aria-current={active === l.id ? "true" : undefined}
                    onClick={(e) => { e.preventDefault(); go(l.id); }}
                  >
                    {t(l.label)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="nav__right">
            <div className="lang" role="group" aria-label="Language">
              <button aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
              <button aria-pressed={lang === "id"} onClick={() => setLang("id")}>ID</button>
            </div>
            <button className="btn btn--gold btn--sm nav__cta" onClick={() => go("brief")} data-cursor="Let's go">
              {t(dict.nav.cta)}
            </button>
            <button className={`burger ${open ? "is-open" : ""}`} aria-expanded={open} aria-controls="sheet" onClick={() => setOpen((o) => !o)}>
              <span className="sr">{t(open ? dict.nav.close : dict.nav.menu)}</span>
              <i /><i />
            </button>
          </div>
        </div>
      </header>
      <span className="progress" aria-hidden="true"><span ref={prog} /></span>

      <div id="sheet" className={`sheet ${open ? "is-open" : ""}`} aria-hidden={!open} {...({ inert: open ? undefined : "" } as Record<string, string | undefined>)}>
        <ul>
          {[...LINKS, { id: "brief", label: dict.nav.cta }].map((l, i) => (
            <li key={l.id} style={{ transitionDelay: open ? `${0.08 + i * 0.05}s` : "0s" }}>
              <a href={`#${l.id}`} onClick={(e) => { e.preventDefault(); go(l.id); }}>
                <span className="sheet__n">{String(i + 1).padStart(2, "0")}</span>
                {t(l.label)}
              </a>
            </li>
          ))}
        </ul>
        <div className="sheet__foot">
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <a href={`https://wa.me/${CONTACT.wa}`} target="_blank" rel="noopener">{CONTACT.phoneDisplay}</a>
          </div>
        <Socials compact />
      </div>
    </>
  );
}
