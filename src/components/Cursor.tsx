import { useEffect, useRef, useState } from "react";
import { gsap } from "../lib/scroll";

/** Custom cursor: gold dot + ring. Fully imperative so React re-renders never reset its state. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setOn(true);
  }, []);

  useEffect(() => {
    if (!on) return;
    const r = ring.current!, d = dot.current!;
    document.documentElement.classList.add("has-cursor");
    const dx = gsap.quickTo(d, "x", { duration: 0.12, ease: "power3" });
    const dy = gsap.quickTo(d, "y", { duration: 0.12, ease: "power3" });
    const rx = gsap.quickTo(r, "x", { duration: 0.45, ease: "power3" });
    const ry = gsap.quickTo(r, "y", { duration: 0.45, ease: "power3" });
    let lastLabel = "";
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      r.classList.remove("is-out"); d.classList.remove("is-out");
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      const el = (e.target as Element | null)?.closest?.("[data-cursor], a, button, input, textarea, label, summary");
      const l = el?.getAttribute("data-cursor") ?? "";
      if (l !== lastLabel) { lastLabel = l; if (text.current) text.current.textContent = l; }
      r.classList.toggle("is-label", !!l);
      r.classList.toggle("is-hover", !!el && !l);
      r.classList.toggle("is-text", !!(el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")));
    };
    const leave = () => { r.classList.add("is-out"); d.classList.add("is-out"); };
    const down = () => r.classList.add("is-down");
    const up = () => r.classList.remove("is-down");
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [on]);

  if (!on) return null;
  return (
    <>
      <div className="cur-dot is-out" ref={dot} aria-hidden="true" />
      <div className="cur-ring is-out" ref={ring} aria-hidden="true"><span ref={text} /></div>
    </>
  );
}
