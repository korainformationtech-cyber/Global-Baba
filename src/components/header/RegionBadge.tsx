import { IndiaFlag } from "@/components/icons/IndiaFlag";

interface RegionBadgeProps {
  countryCode: string;
  countryName: string;
}

/**
 * Compact Deliver-to badge displaying the destination country flag and code.
 */
export function RegionBadge({ countryCode, countryName }: RegionBadgeProps) {
  return (
    <div
      className="flex shrink-0 flex-col items-start justify-center whitespace-nowrap rounded-md px-1.5 py-1 text-left"
      title={`Deliver to ${countryName} (${countryCode})`}
      aria-label={`Deliver to ${countryName} (${countryCode})`}
    >
      <span className="text-[11px] font-medium leading-tight text-[#475569] dark:text-[#94A3B8]">
        Deliver to:
      </span>
      <span className="mt-0.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold leading-none text-[#0F172A] dark:text-[#F8FAFC]">
        <IndiaFlag />
        <span>{countryCode}</span>
      </span>
    </div>
  );
}
