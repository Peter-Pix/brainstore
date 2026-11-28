import { SlidersHorizontal, X } from "lucide-react";
import { defaultFilters } from "@/lib/archive";

const chip = (active) =>
  `border-[3px] border-black font-black uppercase text-[11px] px-3 py-2 ${
    active ? "bg-yellow-400" : "bg-white hover:bg-gray-50"
  }`;

const selectClass =
  "w-full border-[3px] border-black bg-white font-bold text-sm px-2 py-2 focus:outline-none focus:shadow-[3px_3px_0px_0px_#facc15]";

export default function ArchiveFilters({ t, filters, setFilters, shown, total }) {
  const set = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  const difficulties = [
    { value: "all", label: t("archive_all") },
    { value: "low", label: t("dash_difficulty_low") },
    { value: "medium", label: t("dash_difficulty_medium") },
    { value: "high", label: t("dash_difficulty_high") },
  ];

  const selects = [
    {
      key: "cost",
      label: t("archive_cost"),
      options: [
        { value: "all", label: t("archive_all") },
        { value: "low", label: t("archive_cost_low") },
        { value: "mid", label: t("archive_cost_mid") },
        { value: "high", label: t("archive_cost_high") },
        { value: "unknown", label: t("archive_unknown") },
      ],
    },
    {
      key: "speed",
      label: t("archive_speed"),
      options: [
        { value: "all", label: t("archive_all") },
        { value: "fast", label: t("archive_speed_fast") },
        { value: "mid", label: t("archive_speed_mid") },
        { value: "slow", label: t("archive_speed_slow") },
        { value: "unknown", label: t("archive_unknown") },
      ],
    },
    {
      key: "sort",
      label: t("archive_sort"),
      options: [
        { value: "newest", label: t("archive_sort_newest") },
        { value: "score", label: t("archive_sort_score") },
        { value: "cheapest", label: t("archive_sort_cheapest") },
        { value: "profit", label: t("archive_sort_profit") },
        { value: "progress", label: t("archive_sort_progress") },
      ],
    },
  ];

  const active = filters.difficulty !== "all" || filters.cost !== "all" || filters.speed !== "all";

  return (
    <div
      className="border-4 border-black bg-white mb-6"
      style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
    >
      <div className="flex items-center justify-between gap-2 border-b-4 border-black bg-yellow-400 px-4 py-2">
        <p className="font-black uppercase text-xs flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4" /> {t("archive_filters")}
        </p>
        <p className="font-black text-[11px] uppercase text-black/60">
          {shown} / {total}
        </p>
      </div>

      <div className="p-4 space-y-4">
        <div>
          <p className="font-black text-[10px] uppercase mb-2 text-black/50">{t("archive_difficulty")}</p>
          <div className="flex flex-wrap gap-2">
            {difficulties.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => set("difficulty", option.value)}
                aria-pressed={filters.difficulty === option.value}
                className={chip(filters.difficulty === option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          {selects.map((select) => (
            <label key={select.key} className="block">
              <span className="font-black text-[10px] uppercase mb-1 block text-black/50">
                {select.label}
              </span>
              <select
                value={filters[select.key]}
                onChange={(e) => set(select.key, e.target.value)}
                className={selectClass}
              >
                {select.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>

        {active && (
          <button
            type="button"
            onClick={() => setFilters({ ...defaultFilters })}
            className="border-[3px] border-black bg-white font-black uppercase text-[11px] px-3 py-2 flex items-center gap-1.5 hover:bg-red-400"
          >
            <X className="w-3.5 h-3.5" /> {t("archive_reset")}
          </button>
        )}
      </div>
    </div>
  );
}