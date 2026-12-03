import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useI18n, dict } from "../lib/i18n";
import { projects, type Category } from "../data/projects";
import { gsap, ScrollTrigger } from "../lib/scroll";
import ProjectModal from "./ProjectModal";
import Logo from "./Logo";

type F = "all" | Category;

export default function Work() {
  const { t } = useI18n();
  const [filter, setFilter] = useState<F>("all");
  const [open, setOpen] = useState<string | null>(null);
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const list = projects.filter((p) => filter === "all" || p.category === filter);

  // hash deep-linking: #project-001
  useEffect(() => {
    const read = () => {
      const m = location.hash.match(/^#project-(.+)$/);
      setOpen(m && projects.some((p) => p.slug === m[1]) ? m[1] : null);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const openProject = (slug: string) => {
    history.pushState(null, "", `#project-${slug}`);
    setOpen(slug);
  };
  const closeProject = () => {
    history.pushState(null, "", location.pathname + location.search);
    setOpen(null);
  };

  // horizontal pinned rail on wide screens
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      const dist = () => Math.max(0, el.scrollWidth - window.innerWidth);
      const tween = gsap.to(el, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          onUpdate: (s) => section.current?.style.setProperty("--rail", String(s.progress)),
        },
      });
      gsap.utils.toArray<HTMLElement>(".card__media img").forEach((img) => {
        gsap.fromTo(img, { xPercent: 6 }, {
          xPercent: -6, ease: "none",
          scrollTrigger: { trigger: img, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
        });
      });
    });
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, [filter]);

  const filters: F[] = ["all", "jaket", "kemeja", "kaos"];
  const fLabel = (f: F) => (f === "all" ? t(dict.work.all) : t(dict.work[f]));

  return (
    <section className="work" id="work" ref={section} aria-labelledby="work-title">
      <div className="work__track" ref={track}>
        <div className="work__intro">
          <h2 className="display h2" id="work-title">{t(dict.work.title)}</h2>
          <p className="lead">{t(dict.work.lead)}</p>
          <div className="chips" role="group" aria-label="Filter">
            {filters.map((f) => (
              <button key={f} className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {fLabel(f)}
                <span className="chip__n">{f === "all" ? projects.length : projects.filter((p) => p.category === f).length}</span>
              </button>
            ))}
          </div>
          <p className="work__hint" aria-hidden="true"><i />{t(dict.work.hint)}</p>
        </div>

        {list.map((p) => (
          <article className="card" key={p.slug} style={{ ["--tone" as string]: p.tone }}>
            <button className="card__hit" onClick={() => openProject(p.slug)} data-cursor={t(dict.work.open)} aria-label={`${t(dict.work.open)}: ${t(p.title)}, ${p.client}`}>
              <div className={`card__media ${p.coverCut ? "is-cut" : ""}`}>
                <img src={p.cover} alt="" loading="lazy" draggable={false} />
              </div>
              <div className="card__meta">
                {p.number ? <span className="card__num">{p.number}</span> : <Logo className="card__logo" />}
                <div>
                  <h3 className="card__title">{t(p.title)}</h3>
                  <p className="card__client">{p.client}</p>
                </div>
                <span className="card__status label">{p.number ? `${t(dict.work.project)} ${p.number}` : t(dict.work.studio)}</span>
              </div>
            </button>
          </article>
        ))}
        <div className="work__end" aria-hidden="true" />
      </div>
      <div className="work__rail" aria-hidden="true"><span /></div>
      <ProjectModal slug={open} onClose={closeProject} onNavigate={openProject} />
    </section>
  );
}
