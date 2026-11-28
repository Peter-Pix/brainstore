export const VERDICT_STYLES = {
  high: "bg-green-400",
  medium: "bg-yellow-400",
  low: "bg-red-400",
};

export const RESEARCH_FIELDS = [
  "competition",
  "market_gap",
  "price_level",
  "ideal_buyer",
  "time_to_first_sale",
];

export function verdictLabel(t, verdict) {
  if (verdict === "high") return t("verdict_high");
  if (verdict === "medium") return t("verdict_medium");
  if (verdict === "low") return t("verdict_low");
  return null;
}

export function hasResearch(source) {
  if (!source) return false;
  return RESEARCH_FIELDS.some((key) => Boolean(source[key]));
}

export function hasChartData(source) {
  return Number(source?.cost_estimate) > 0 && Number(source?.profit_potential) > 0;
}

export function formatMoney(value, unit) {
  if (typeof value !== "number" || !isFinite(value)) return "-";
  return `${new Intl.NumberFormat("cs-CZ").format(Math.round(value))} ${unit}`;
}