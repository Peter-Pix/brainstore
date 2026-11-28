import { Clock, MapPinned, TrendingUp, Wallet } from "lucide-react";
import { formatMoney } from "@/lib/research";
import { progressOf } from "@/lib/archive";

export default function ArchiveMetrics({ session, t }) {
  const { done, total } = progressOf(session);
  const cost = Number(session.cost_estimate);
  const profit = Number(session.profit_potential);

  const cells = [
    { icon: Wallet, label: t("archive_cost"), value: cost > 0 ? formatMoney(cost, "Kč") : "—" },
    { icon: TrendingUp, label: t("archive_profit"), value: profit > 0 ? formatMoney(profit, "Kč") : "—" },
    { icon: Clock, label: t("archive_speed"), value: session.time_to_first_sale || "—" },
    { icon: MapPinned, label: t("archive_progress"), value: total > 0 ? `${done}/${total}` : "—" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 bg-black border-t-4 border-black">
      {cells.map((cell) => {
        const Icon = cell.icon;
        return (
          <div key={cell.label} className="bg-white p-3 min-w-0">
            <p className="font-black text-[9px] uppercase tracking-wide text-black/50 flex items-center gap-1">
              <Icon className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{cell.label}</span>
            </p>
            <p className="font-black text-sm leading-tight mt-1 line-clamp-2 break-words">{cell.value}</p>
          </div>
        );
      })}
    </div>
  );
}