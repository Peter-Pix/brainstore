import { motion } from "framer-motion";
import { VERDICT_STYLES } from "@/lib/research";

export default function ResearchPanel({ research, t }) {
  const rows = [
    { key: "competition", label: t("res_competition"), emoji: "🏁" },
    { key: "market_gap", label: t("res_gap"), emoji: "🧩" },
    { key: "price_level", label: t("res_price"), emoji: "💵" },
    { key: "ideal_buyer", label: t("res_buyer"), emoji: "🙋" },
    { key: "time_to_first_sale", label: t("res_time"), emoji: "⏱" },
  ].filter((row) => research?.[row.key]);

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2 }}
      className="overflow-hidden"
    >
      <div className="mt-2 bg-white border-[3px] border-black p-4 space-y-3">
        {rows.map((row) => (
          <div key={row.key}>
            <p className="font-black text-[11px] uppercase tracking-wide mb-0.5">
              {row.emoji} {row.label}
            </p>
            <p className="font-bold text-sm leading-snug">{research[row.key]}</p>
          </div>
        ))}
        {research.verdict_reason && (
          <div
            className={`${VERDICT_STYLES[research.verdict] || "bg-gray-200"} border-[3px] border-black p-3`}
          >
            <p className="font-black text-[11px] uppercase tracking-wide mb-0.5">
              {t("res_verdict")}
            </p>
            <p className="font-bold text-sm leading-snug">{research.verdict_reason}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}