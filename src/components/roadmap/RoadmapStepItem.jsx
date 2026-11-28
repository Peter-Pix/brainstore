import { useState } from "react";
import { Check, Clock, Plus, Trash2, Wallet } from "lucide-react";

export default function RoadmapStepItem({
  step,
  index,
  isLast,
  isCurrent,
  t,
  onToggleStep,
  onToggleTask,
  onAddTask,
  onRemoveTask,
}) {
  const [newTask, setNewTask] = useState("");
  const isDone = Boolean(step.done);
  const tasks = step.tasks || [];
  const doneTaskCount = tasks.filter((item) => item.done).length;

  const submitTask = (e) => {
    e.preventDefault();
    const trimmed = newTask.trim();
    if (!trimmed) return;
    onAddTask(trimmed);
    setNewTask("");
  };

  return (
    <li className="flex gap-3">
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={onToggleStep}
          aria-pressed={isDone}
          aria-label={step.title}
          className={`w-10 h-10 border-4 border-black flex items-center justify-center font-black flex-shrink-0 ${
            isDone ? "bg-green-400" : isCurrent ? "bg-yellow-400" : "bg-white"
          }`}
          style={{ boxShadow: "3px 3px 0px 0px rgba(0,0,0,1)" }}
        >
          {isDone ? <Check className="w-5 h-5" /> : index + 1}
        </button>
        {!isLast && <div className={`w-1 flex-1 my-1 ${isDone ? "bg-green-400" : "bg-black/20"}`} />}
      </div>

      <div
        className={`flex-1 border-4 border-black p-4 mb-1 space-y-3 ${
          isDone ? "bg-green-50" : isCurrent ? "bg-yellow-50" : "bg-white"
        }`}
        style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
      >
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <p className={`font-black uppercase leading-tight ${isDone ? "line-through text-black/50" : ""}`}>
            {step.title}
          </p>
          <div className="flex items-center gap-2">
            {tasks.length > 0 && (
              <span className="bg-white border-[3px] border-black font-black text-[10px] uppercase px-2 py-0.5">
                {doneTaskCount}/{tasks.length}
              </span>
            )}
            {isCurrent && (
              <span className="bg-yellow-400 border-[3px] border-black font-black text-[10px] uppercase px-2 py-0.5">
                {t("project_roadmap_next")}
              </span>
            )}
          </div>
        </div>

        <p className="font-bold text-sm text-black/70 leading-relaxed">{step.description}</p>

        <div className="flex gap-2 flex-wrap">
          {step.timeframe && (
            <span className="bg-yellow-400 border-[3px] border-black font-black text-[11px] uppercase px-2 py-0.5 flex items-center gap-1">
              <Clock className="w-3 h-3" /> {step.timeframe}
            </span>
          )}
          {step.cost && (
            <span className="bg-blue-400 border-[3px] border-black font-black text-[11px] uppercase px-2 py-0.5 flex items-center gap-1">
              <Wallet className="w-3 h-3" /> {step.cost}
            </span>
          )}
        </div>

        <div className="pt-2 border-t-[3px] border-black/15 space-y-2">
          {tasks.length > 0 && (
            <p className="font-black uppercase text-[10px] text-black/50">{t("roadmap_checklist_label")}</p>
          )}

          {tasks.length > 0 && (
            <ul className="space-y-1.5">
              {tasks.map((task, taskIdx) => (
                <li
                  key={taskIdx}
                  className={`flex items-start gap-2.5 border-2 border-black px-2.5 py-2 ${
                    task.done ? "bg-green-100/80" : "bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(taskIdx)}
                    aria-pressed={Boolean(task.done)}
                    aria-label={task.title}
                    className={`w-5 h-5 mt-0.5 border-[2.5px] border-black flex items-center justify-center flex-shrink-0 ${
                      task.done ? "bg-green-400" : "bg-white hover:bg-yellow-200"
                    }`}
                  >
                    {task.done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleTask(taskIdx)}
                    className={`flex-1 text-left font-bold text-xs leading-snug ${
                      task.done ? "line-through text-black/50" : "text-black"
                    }`}
                  >
                    {task.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveTask(taskIdx)}
                    aria-label={t("delete")}
                    className="text-black/40 hover:text-black p-0.5 flex-shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={submitTask} className="flex gap-2 pt-1">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder={t("roadmap_add_task_placeholder")}
              className="flex-1 border-[2.5px] border-black bg-white px-2.5 py-1.5 font-bold text-xs focus:outline-none focus:bg-yellow-50"
            />
            <button
              type="submit"
              className="bg-white hover:bg-yellow-400 border-[2.5px] border-black font-black uppercase text-[11px] px-3 py-1.5 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> {t("roadmap_add_task_btn")}
            </button>
          </form>
        </div>
      </div>
    </li>
  );
}