import { CONTACT } from "../data/projects";
import { useI18n } from "../lib/i18n";

const I = {
  ig: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="17.4" cy="6.6" r="1.2" fill="currentColor"/></svg>,
  bag: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2L5 8Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" strokeWidth="1.8"/></svg>,
  store: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9l1.5-5h13L20 9M4 9h16M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M5.5 12v8h13v-8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg>,
  note: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4v10.5a3.5 3.5 0 1 1-3-3.46M14 4c.6 2.4 2.4 4 5 4.3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
};

export default function Socials({ compact = false }: { compact?: boolean }) {
  const { lang } = useI18n();
  const soon = lang === "id" ? "Segera" : "Soon";
  const items = [
    { name: "Instagram", handle: `@${CONTACT.instagram}`, href: CONTACT.instagramUrl, icon: I.ig },
    { name: "Shopee", icon: I.bag },
    { name: "Tokopedia", icon: I.store },
    { name: "TikTok Shop", icon: I.note },
  ];
  return (
    <ul className={`soc ${compact ? "soc--compact" : ""}`}>
      {items.map((it) => (
        <li key={it.name}>
          {it.href ? (
            <a className="soc__item is-live" href={it.href} target="_blank" rel="noopener" data-cursor="Follow">
              <span className="soc__ic">{it.icon}</span>
              <span className="soc__txt"><strong>{it.name}</strong><small>{it.handle}</small></span>
            </a>
          ) : (
            <span className="soc__item" aria-label={`${it.name}, ${soon}`}>
              <span className="soc__ic">{it.icon}</span>
              <span className="soc__txt"><strong>{it.name}</strong><small className="soc__soon">{soon}</small></span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
