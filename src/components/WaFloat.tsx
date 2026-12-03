import { useEffect, useState } from "react";
import { useI18n, dict } from "../lib/i18n";
import { WaIcon } from "./Brief";
import { useChat } from "./ChatComposer";

export default function WaFloat() {
  const { t } = useI18n();
  const chat = useChat();
  const [show, setShow] = useState(false);
  useEffect(() => {
    let raf = 0;
    let contactTop = Infinity;
    const measure = () => {
      const c = document.getElementById("contact");
      contactTop = c ? c.getBoundingClientRect().top + window.scrollY : Infinity;
    };
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY, vh = window.innerHeight;
        setShow(y > vh * 0.9 && y + vh * 0.9 < contactTop);
      });
    };
    measure();
    const t = setInterval(measure, 2000); // layout shifts (pins, images) move the footer
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", measure);
    on();
    return () => { cancelAnimationFrame(raf); clearInterval(t); window.removeEventListener("scroll", on); window.removeEventListener("resize", measure); };
  }, []);
  return (
    <button
      className={`waf ${show ? "is-on" : ""}`}
      onClick={() => chat("order")}
      aria-label={t(dict.common.waFloat)}
      tabIndex={show ? 0 : -1}
      data-cursor="Chat"
    >
      <WaIcon />
      <span className="waf__tip">{t(dict.common.waFloat)}</span>
    </button>
  );
}
