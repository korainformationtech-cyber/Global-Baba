const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const INR_WHOLE_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/**
 * Formats a numeric price using Indian numbering and currency rules (`en-IN`).
 * Falls back gracefully for non-INR currency codes.
 */
export function formatCurrencyAmount(
  value: string | number | null | undefined,
  currency: string = "INR",
): string {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  const numeric = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isFinite(numeric)) {
    return String(value);
  }

  const normalizedCurrency = (currency || "INR").trim().toUpperCase();
  if (normalizedCurrency === "INR") {
    return Number.isInteger(numeric)
      ? INR_WHOLE_FORMATTER.format(numeric)
      : INR_FORMATTER.format(numeric);
  }

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: normalizedCurrency,
      maximumFractionDigits: Number.isInteger(numeric) ? 0 : 2,
    }).format(numeric);
  } catch {
    return `${normalizedCurrency} ${numeric.toLocaleString("en-IN")}`;
  }
}

/**
 * Formats an integer or quantity using the `en-IN` grouping convention.
 */
export function formatIndianNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value);
}

/**
 * Formats an indicative INR price range (e.g. `₹18,500 – ₹34,000 / unit`).
 */
export function formatInrRange(
  min: number,
  max: number,
  unitSuffix: string = "unit",
): string {
  const minStr = formatCurrencyAmount(min, "INR");
  const maxStr = formatCurrencyAmount(max, "INR");
  return `${minStr} – ${maxStr} / ${unitSuffix}`;
}
