import { useEffect } from "react";
import { gsap, ScrollTrigger, reducedMotion } from "./scroll";

/**
 * Declarative scroll reveals:
 *  data-reveal="title"  – lines rise out of a mask
 *  data-reveal="cut"    – image is "cut" open from the bottom like fabric off a roll
 *  data-reveal="stitch" – a stitched line sews itself across
 *  data-reveal="rise"   – quiet fade + lift for supporting text
 */
export function useReveals(ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    if (reducedMotion()) {
      document.documentElement.classList.add("no-motion");
      return;
    }
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal='title']").forEach((el) => {
        const inner = el.querySelectorAll<HTMLElement>(".ln > span");
        const targets = inner.length ? inner : [el];
        gsap.fromTo(targets, { yPercent: 105 }, {
          yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.08,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal='cut']").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, {
          clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
        const img = el.querySelector("img");
        if (img) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal='thread']").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(0% 100% 0% 0%)" }, {
          clipPath: "inset(0% 0% 0% 0%)", duration: 2, ease: "power2.inOut",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal='stitch']").forEach((el) => {
        gsap.fromTo(el, { scaleX: 0 }, {
          scaleX: 1, duration: 1.4, ease: "power3.inOut", transformOrigin: "left center",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal='rise']").forEach((el) => {
        gsap.fromTo(el, { y: 28, opacity: 0 }, {
          y: 0, opacity: 1, duration: 1, ease: "power3.out", delay: Number(el.dataset.delay || 0),
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
    });
    const t = setTimeout(() => ScrollTrigger.refresh(), 600);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    return () => { clearTimeout(t); window.removeEventListener("load", onLoad); ctx.revert(); };
  }, [ready]);
}
