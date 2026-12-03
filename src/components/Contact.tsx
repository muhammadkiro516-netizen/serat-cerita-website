import { useEffect, useState } from "react";
import { useI18n, dict } from "../lib/i18n";
import { CONTACT } from "../data/projects";
import { useToast, copyText } from "../lib/toast";
import { scrollTop } from "../lib/scroll";
import Logo from "./Logo";
import { WaIcon } from "./Brief";
import Socials from "./Socials";

function useJakartaTime(lang: string) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  return now.toLocaleTimeString(lang === "id" ? "id-ID" : "en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export default function Contact() {
  const { t, lang } = useI18n();
  const toast = useToast();
  const time = useJakartaTime(lang);
  const hello = lang === "id" ? "Halo Serat Cerita! Aku punya ide project nih." : "Hey Serat Cerita! I've got a project idea.";
  return (
    <footer className="ct" id="contact" aria-labelledby="ct-title">
      <div className="wrap">
        <p className="script ct__script" data-reveal="rise">{t(dict.contact.script)}</p>
        <h2 className="ct__title" id="ct-title" data-reveal="title">{t(dict.contact.title).split("|").map((l, i) => <span className="ln" key={i}><span>{l}</span></span>)}</h2>
        <div className="ct__row">
          <p className="lead">{t(dict.contact.lead)}</p>
          <div className="ct__btns">
            <a className="btn btn--gold" href={`https://wa.me/${CONTACT.wa}?text=${encodeURIComponent(hello)}`} target="_blank" rel="noopener" data-cursor="Chat">
              <WaIcon />{t(dict.contact.wa)}
            </a>
            <button className="btn btn--line" onClick={async () => { if (await copyText(CONTACT.email)) toast(t(dict.contact.emailCopied)); }}>
              {t(dict.contact.copyEmail)}
            </button>
          </div>
        </div>
        <span className="stitch" data-reveal="stitch" aria-hidden="true" />
        <dl className="ct__info">
          <div><dt>Email</dt><dd><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></dd></div>
          <div><dt>WhatsApp</dt><dd><a href={`https://wa.me/${CONTACT.wa}`} target="_blank" rel="noopener">{CONTACT.phoneDisplay}</a></dd></div>
          <div><dt>{t(dict.contact.local)}</dt><dd className="ct__time"><time>{time}</time> WIB</dd></div>
        </dl>
        <div className="ct__soc">
          <p className="ct__socT">{lang === "id" ? "Temukan kami di" : "Find us on"}</p>
          <Socials />
        </div>
      </div>
      <div className="ct__word" aria-hidden="true"><span>Serat Cerita</span></div>
      <div className="wrap ct__base">
        <Logo className="ct__logo" />
        <p>© {new Date().getFullYear()} Serat Cerita. {t(dict.contact.rights)}</p>
        <button className="link" onClick={scrollTop}>{t(dict.contact.top)}</button>
      </div>
    </footer>
  );
}
