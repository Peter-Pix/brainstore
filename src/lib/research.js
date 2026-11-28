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