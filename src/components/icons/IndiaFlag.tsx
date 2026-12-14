import type { SVGProps } from "react";

/**
 * Accessible SVG representation of the Indian national flag for the Deliver-to badge.
 */
export function IndiaFlag(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 16"
      width={20}
      height={14}
      aria-hidden="true"
      className="shrink-0 rounded-[2px] border border-slate-200/80 shadow-2xs"
      {...props}
    >
      <rect width="24" height="5.33" y="0" fill="#FF9933" />
      <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
      <rect width="24" height="5.33" y="10.67" fill="#138808" />
      <circle
        cx="12"
        cy="8"
        r="1.9"
        fill="none"
        stroke="#000080"
        strokeWidth="0.6"
      />
      <circle cx="12" cy="8" r="0.45" fill="#000080" />
    </svg>
  );
}
