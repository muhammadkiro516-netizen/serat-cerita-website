import { useEffect, useState } from "react";
import { useI18n, dict } from "../lib/i18n";
import { CONTACT } from "../data/projects";
import { WaIcon } from "./Brief";

export default function WaFloat() {
  const { t, lang } = useI18n();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => {
      const c = document.getElementById("contact");
      const nearEnd = c ? c.getBoundingClientRect().top < window.innerHeight * 0.8 : false;
      setShow(window.scrollY > window.innerHeight * 0.9 && !nearEnd);
    };
    window.addEventListener("scroll", on, { passive: true });
    on();
    return () => window.removeEventListener("scroll", on);
  }, []);
  const text = lang === "id" ? "Halo Serat Cerita! Aku mau tanya-tanya soal project." : "Hey Serat Cerita! Got a quick question about a project.";
  return (
    <a
      className={`waf ${show ? "is-on" : ""}`}
      href={`https://wa.me/${CONTACT.wa}?text=${encodeURIComponent(text)}`}
      target="_blank" rel="noopener"
      aria-label={t(dict.common.waFloat)}
      tabIndex={show ? 0 : -1}
      data-cursor="Chat"
    >
      <WaIcon />
      <span className="waf__tip">{t(dict.common.waFloat)}</span>
    </a>
  );
}
