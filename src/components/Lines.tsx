import type { ElementType, ReactNode } from "react";

/** Title split into masked lines for the "title" reveal. Pass lines as an array. */
export default function Lines({ as: Tag = "h2", lines, className, id }: { as?: ElementType; lines: ReactNode[]; className?: string; id?: string }) {
  return (
    <Tag className={className} data-reveal="title" id={id}>
      {lines.map((l, i) => (
        <span className="ln" key={i}><span>{l}</span></span>
      ))}
    </Tag>
  );
}
