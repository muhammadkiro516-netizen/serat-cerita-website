import { LOGO_PATH, LOGO_VIEWBOX } from "../lib/logo";

export default function Logo({ className, title = "Serat Cerita" }: { className?: string; title?: string }) {
  return (
    <svg className={className} viewBox={LOGO_VIEWBOX} role="img" aria-label={title}>
      <path d={LOGO_PATH} fillRule="evenodd" fill="currentColor" />
    </svg>
  );
}
