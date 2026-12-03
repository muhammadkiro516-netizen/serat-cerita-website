import { useEffect, useState } from "react";
import { I18nProvider, useI18n, dict } from "./lib/i18n";
import { ToastProvider } from "./lib/toast";
import { BriefProvider } from "./lib/brief";
import { initScroll } from "./lib/scroll";
import { useReveals } from "./lib/reveals";
import Preloader from "./components/Preloader";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import Manifesto from "./components/Manifesto";
import Services from "./components/Services";
import Work from "./components/Work";
import Fragmen from "./components/Fragmen";
import Process from "./components/Process";
import JacketLab from "./components/JacketLab";
import Brief from "./components/Brief";
import Faq from "./components/Faq";
import Contact from "./components/Contact";
import Cursor from "./components/Cursor";
import WaFloat from "./components/WaFloat";
import { ChatProvider } from "./components/ChatComposer";

function Shell() {
  const { t } = useI18n();
  const [ready, setReady] = useState(false);
  useEffect(() => { initScroll(); }, []);
  useReveals(ready);
  return (
    <>
      <a className="skip" href="#main">{t(dict.common.skip)}</a>
      <Preloader onDone={() => setReady(true)} />
      <Cursor />
      <Nav />
      <main id="main">
        <Hero ready={ready} />
        <Marquee />
        <Manifesto />
        <Services />
        <Fragmen />
        <Work />
        <Process />
        <JacketLab />
        <Brief />
        <Faq />
      </main>
      <Contact />
      <WaFloat />
      <div className="grain" aria-hidden="true" />
    </>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <ToastProvider>
        <BriefProvider>
          <ChatProvider>
            <Shell />
          </ChatProvider>
        </BriefProvider>
      </ToastProvider>
    </I18nProvider>
  );
}
