import { useId } from "react";

/** Flowing gold thread divider: two interlaced curves that sew in from the left on scroll. */
export default function Thread({ className = "" }: { className?: string }) {
  const id = `thread-g-${useId().replace(/:/g, "")}`;
  return (
    <svg className={`thread ${className}`} viewBox="0 0 1200 44" preserveAspectRatio="none" aria-hidden="true" data-reveal="thread">
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#DCBD79" stopOpacity="0" />
          <stop offset=".12" stopColor="#DCBD79" stopOpacity=".9" />
          <stop offset=".85" stopColor="#DCBD79" stopOpacity=".9" />
          <stop offset="1" stopColor="#DCBD79" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="t1" stroke={`url(#${id})`} d="M0 26 C 120 6, 240 6, 360 22 S 600 40, 760 20 S 1020 4, 1200 22" />
      <path className="t2" stroke={`url(#${id})`} d="M0 18 C 140 36, 280 38, 420 20 S 660 2, 820 24 S 1060 38, 1200 16" />
    </svg>
  );
}
