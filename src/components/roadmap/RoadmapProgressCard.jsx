import { CheckSquare, Loader2, Sparkles } from "lucide-react";

const FILTERS = [
  { id: "all", labelKey: "roadmap_filter_all" },
  { id: "open", labelKey: "roadmap_filter_open" },
  { id: "done", labelKey: "roadmap_filter_done" },
];

export default function RoadmapProgressCard({
  t,
  percent,
  doneTasks,
  totalTasks,
  donePhases,
  totalPhases,
  filter,
  onFilterChange,
  hasSubTasks,
  generatingTasks,
  onGenerateTasks,
}) {
  return (
    <div
      className="border-4 border-black bg-white p-5 space-y-4"
      style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
    >
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <p className="font-black uppercase text-xs text-black/60 flex items-center gap-1.5">
            <CheckSquare className="w-4 h-4 text-black" /> {t("roadmap_progress_title")}
          </p>
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="text-4xl font-black leading-none">{percent}%</span>
            <span className="font-bold text-sm text-black/70">
              {totalTasks > 0
                ? `${doneTasks}/${totalTasks} ${t("roadmap_tasks_done")} · ${donePhases}/${totalPhases} ${t("roadmap_phases_done")}`
                : `${donePhases}/${totalPhases} ${t("roadmap_phases_done")}`}
            </span>
          </div>
        </div>

        {!hasSubTasks && totalPhases > 0 && (
          <button
            type="button"
            onClick={onGenerateTasks}
            disabled={generatingTasks}
            className="bg-yellow-400 border-4 border-black font-black uppercase text-xs px-4 py-2.5 inline-flex items-center gap-2 disabled:opacity-50"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            {generatingTasks ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {generatingTasks ? t("roadmap_generating_tasks") : t("roadmap_generate_tasks")}
          </button>
        )}
      </div>

      <div className="h-6 border-4 border-black bg-white overflow-hidden">
        <div
          className="h-full bg-green-400 transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {FILTERS.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onFilterChange(item.id)}
              aria-pressed={active}
              className={`border-[3px] border-black font-black uppercase text-[11px] px-3 py-1.5 ${
                active ? "bg-black text-white" : "bg-white hover:bg-yellow-100"
              }`}
            >
              {t(item.labelKey)}
            </button>
          );
        })}
      </div>
    </div>
  );
}