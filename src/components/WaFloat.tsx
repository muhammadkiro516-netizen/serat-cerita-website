import { useEffect, useState } from "react";
import { useI18n, dict } from "../lib/i18n";
import { WaIcon } from "./Brief";
import { useChat } from "./ChatComposer";

export default function WaFloat() {
  const { t } = useI18n();
  const chat = useChat();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => {
      const c = document.getElementById("contact");
      const nearEnd = c ? c.getBoundingClientRect().top < window.innerHeight * 0.9 : false;
      setShow(window.scrollY > window.innerHeight * 0.9 && !nearEnd);
    };
    window.addEventListener("scroll", on, { passive: true });
    on();
    return () => window.removeEventListener("scroll", on);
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
