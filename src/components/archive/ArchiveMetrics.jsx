import { Clock, MapPinned, TrendingUp, Wallet } from "lucide-react";
import { formatMoney } from "@/lib/research";
import { progressOf } from "@/lib/archive";

export default function ArchiveMetrics({ session, t }) {
  const { done, total } = progressOf(session);
  const cost = Number(session.cost_estimate);
  const profit = Number(session.profit_potential);

  const cells = [
    {
      icon: Wallet,
      label: t("archive_cost"),
      value: cost > 0 ? formatMoney(cost, "Kč") : "—",
      big: true,
    },
    {
      icon: TrendingUp,
      label: t("archive_profit"),
      value: profit > 0 ? formatMoney(profit, "Kč") : "—",
      big: true,
    },
    {
      icon: Clock,
      label: t("archive_speed"),
      value: session.time_to_first_sale || "—",
    },
    {
      icon: MapPinned,
      label: t("archive_progress"),
      value: total > 0 ? `${done}/${total}` : "—",
      big: true,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-1 bg-black border-t-4 border-black">
      {cells.map((cell) => {
        const Icon = cell.icon;
        return (
          <div key={cell.label} className="bg-white p-3 min-w-0 sm:p-4">
            <p className="font-black text-[10px] uppercase tracking-wider text-black/45 flex items-start gap-1.5">
              <Icon className="w-3.5 h-3.5 flex-shrink-0 mt-[1px]" />
              <span className="min-w-0">{cell.label}</span>
            </p>
            <p
              className={`font-black leading-snug mt-1.5 break-words tabular-nums ${
                cell.big ? "text-lg" : "text-sm"
              }`}
            >
              {cell.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}