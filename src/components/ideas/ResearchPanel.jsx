import { VERDICT_STYLES, hasChartData, formatMoney } from "@/lib/research";
import { ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, Tooltip } from "recharts";

export default function ResearchPanel({ research, t }) {
  const rows = [
    { key: "competition", label: t("res_competition"), emoji: "🏁" },
    { key: "market_gap", label: t("res_gap"), emoji: "🧩" },
    { key: "price_level", label: t("res_price"), emoji: "💵" },
    { key: "ideal_buyer", label: t("res_buyer"), emoji: "🙋" },
    { key: "time_to_first_sale", label: t("res_time"), emoji: "⏱" },
    { key: "best_sales_channel", label: t("res_channel"), emoji: "📣" },
  ].filter((row) => research?.[row.key]);

  const chartData = hasChartData(research)
    ? [
        { name: t("chart_cost"), value: Number(research.cost_estimate), fill: "#111111" },
        { name: t("chart_profit"), value: Number(research.profit_potential), fill: "#4ade80" },
      ]
    : null;

  const ratio = chartData ? Number(research.profit_potential) / Number(research.cost_estimate) : null;

  return (
    <div className="mt-2 bg-white border-[3px] border-black p-4 space-y-3">
      {rows.map((row) => (
        <div key={row.key}>
          <p className="font-black text-[11px] uppercase tracking-wide mb-0.5">
            {row.emoji} {row.label}
          </p>
          <p className="font-bold text-sm leading-snug">{research[row.key]}</p>
        </div>
      ))}

      {chartData && (
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="font-black text-[11px] uppercase tracking-wide">
              📊 {t("res_chart_title")}
            </p>
            <span className="bg-black text-white font-black text-[10px] px-2 py-0.5 uppercase">
              {ratio.toLocaleString(undefined, { maximumFractionDigits: 1 })}×
            </span>
          </div>
          <div className="h-36 border-[3px] border-black p-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={{ stroke: "#000" }}
                  tick={{ fontSize: 10, fontWeight: 800, fill: "#000" }}
                />
                <YAxis hide />
                <Tooltip
                  formatter={(value) => formatMoney(value, t("chart_unit"))}
                  contentStyle={{
                    border: "3px solid #000",
                    borderRadius: 0,
                    fontWeight: 800,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="value" barSize={36} isAnimationActive={false}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="font-bold text-[11px] text-black/50 mt-1">
            {t("chart_caption")} ({t("chart_unit")})
          </p>
        </div>
      )}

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
  );
}