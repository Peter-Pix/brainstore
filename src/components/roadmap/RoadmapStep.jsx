import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, CheckCircle, Copy, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { constitutionBlock, languageName } from "@/lib/ai";
import RoadmapProgressCard from "@/components/roadmap/RoadmapProgressCard";
import RoadmapStepItem from "@/components/roadmap/RoadmapStepItem";

export default function RoadmapStep({
  t,
  language,
  idea,
  sessionId,
  initialSteps,
  initialPrompt,
  constitution,
  onUpdate,
  onBack,
  onNewIdea,
}) {
  const [steps, setSteps] = useState(initialSteps || null);
  const [prompt, setPrompt] = useState(initialPrompt || "");
  const [loading, setLoading] = useState(initialSteps === undefined);
  const [failed, setFailed] = useState(false);
  const [generatingTasks, setGeneratingTasks] = useState(false);
  const [promptLoading, setPromptLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [filter, setFilter] = useState("all");

  const persist = async (patch) => {
    if (onUpdate) await onUpdate(patch);
    else await base44.entities.IdeaSession.update(sessionId, patch);
  };

  useEffect(() => {
    if (initialSteps === undefined) generateRoadmap();
  }, []);

  const generateRoadmap = async () => {
    setLoading(true);
    setFailed(false);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a launch operator who has taken many digital products from zero to the first paying customers. Build a practical launch roadmap in ${languageName(language)}.

Product: ${idea.title}
What it does: ${idea.description}
Target audience: ${idea.target_audience}
Ideal buyer: ${idea.ideal_buyer || idea.target_audience}
Price level: ${idea.price_level || "not specified"}
Launch cost estimate: ${idea.cost_estimate || "unknown"} CZK
Time to first sale: ${idea.time_to_first_sale || "unknown"}
Best sales channel: ${idea.best_sales_channel || "not specified"}
${constitutionBlock(constitution)}
RULES:
- 6 to 8 concrete phases in the right order, from nothing to the first sale and what to do right after it (landing page live, sales page copy, demo video, payments, first outreach, ads, follow-up).
- Each phase has: title, description, timeframe, cost in CZK, AND 3 to 4 concrete actionable checklist sub-tasks (tasks) that can be ticked off one by one.
- Follow what works on the US market today. Be specific, no fluff, no generic advice.
- The last phase is closing the first sale and the immediate next move.

Return JSON { steps: [ { title, description, timeframe, cost, tasks: [ { title } ] } ] }.`,
        response_json_schema: {
          type: "object",
          properties: {
            steps: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  timeframe: { type: "string" },
                  cost: { type: "string" },
                  tasks: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: { title: { type: "string" } },
                    },
                  },
                },
              },
            },
          },
        },
      });
      const normalized = (result.steps || []).map((step) => ({
        ...step,
        done: false,
        tasks: (step.tasks || []).map((task) => ({ title: task.title || String(task), done: false })),
      }));
      setSteps(normalized);
      await persist({ roadmap: normalized, status: "completed" });
    } catch (error) {
      setFailed(true);
    }
    setLoading(false);
  };

  const generateSubTasks = async () => {
    if (!steps?.length) return;
    setGeneratingTasks(true);
    try {
      const list = steps.map((s, i) => `${i + 1}. ${s.title}: ${s.description || ""}`).join("\n");
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Break each launch phase of "${idea.title}" into 3 to 4 concrete, actionable checklist sub-tasks in ${languageName(language)}. Keep each sub-task short (one clear action).

Phases:
${list}

Return JSON { phases: [ { tasks: [ "task 1", "task 2", "task 3" ] } ] } in the exact same order (${steps.length} items).`,
        response_json_schema: {
          type: "object",
          properties: {
            phases: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  tasks: { type: "array", items: { type: "string" } },
                },
              },
            },
          },
        },
      });
      const phases = result.phases || [];
      const next = steps.map((step, i) => {
        const existing = step.tasks || [];
        if (existing.length > 0) return step;
        const rawTasks = phases[i]?.tasks || [];
        return {
          ...step,
          tasks: rawTasks.map((title) => ({ title, done: Boolean(step.done) })),
        };
      });
      setSteps(next);
      await persist({ roadmap: next });
      toast.success(t("roadmap_tasks_generated"));
    } catch (error) {
      toast.error(t("error_generic"));
    }
    setGeneratingTasks(false);
  };

  const updateSteps = async (next) => {
    setSteps(next);
    await persist({ roadmap: next });
  };

  const toggleStep = async (index) => {
    const next = steps.map((step, i) => {
      if (i !== index) return step;
      const done = !step.done;
      const tasks = (step.tasks || []).map((task) => ({ ...task, done }));
      return { ...step, done, tasks };
    });
    await updateSteps(next);
  };

  const toggleTask = async (stepIndex, taskIndex) => {
    const next = steps.map((step, i) => {
      if (i !== stepIndex) return step;
      const tasks = (step.tasks || []).map((task, ti) => (ti === taskIndex ? { ...task, done: !task.done } : task));
      const allDone = tasks.length > 0 && tasks.every((task) => task.done);
      return { ...step, tasks, done: allDone };
    });
    await updateSteps(next);
  };

  const addTask = async (stepIndex, title) => {
    const next = steps.map((step, i) => {
      if (i !== stepIndex) return step;
      const tasks = [...(step.tasks || []), { title, done: false }];
      return { ...step, tasks, done: false };
    });
    await updateSteps(next);
  };

  const removeTask = async (stepIndex, taskIndex) => {
    const next = steps.map((step, i) => {
      if (i !== stepIndex) return step;
      const tasks = (step.tasks || []).filter((_, ti) => ti !== taskIndex);
      const done = tasks.length > 0 ? tasks.every((task) => task.done) : step.done;
      return { ...step, tasks, done };
    });
    await updateSteps(next);
  };

  const generatePrompt = async () => {
    setPromptLoading(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an expert at writing prompts for AI coders. Create a PERFECT, DETAILED prompt for the base44 AI coder.

Tool info:
Name: ${idea.title}
Description: ${idea.description}
Target audience: ${idea.target_audience}
Monetization: ${idea.monetization}
${constitutionBlock(constitution)}
IMPORTANT: The prompt must be:
- In ${languageName(language)}
- Extremely detailed and specific
- Include all features and functionality
- Describe exact UI/UX requirements
- Include database entities
- Explain the app workflow
- Written so the AI coder creates a complete, usable app on the first try

Create this perfect prompt as one coherent paragraph.`,
        response_json_schema: {
          type: "object",
          properties: { prompt: { type: "string" } },
        },
      });
      setPrompt(result.prompt);
      await persist({ final_prompt: result.prompt, status: "completed" });
    } catch (error) {
      toast.error(t("error_generic"));
    }
    setPromptLoading(false);
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    toast.success(t("copied"));
    setTimeout(() => setCopied(false), 2000);
  };

  const totalPhases = steps?.length || 0;
  const donePhases = steps?.filter((step) => step.done).length || 0;
  const totalTasks = (steps || []).reduce((sum, step) => sum + (step.tasks?.length || 0), 0);
  const doneTasks = (steps || []).reduce(
    (sum, step) => sum + (step.tasks || []).filter((task) => task.done).length,
    0
  );
  const totalUnits = (steps || []).reduce((sum, step) => sum + Math.max(1, step.tasks?.length || 0), 0);
  const doneUnits = (steps || []).reduce((sum, step) => {
    const tasks = step.tasks || [];
    if (tasks.length > 0) return sum + tasks.filter((task) => task.done).length;
    return sum + (step.done ? 1 : 0);
  }, 0);
  const percent = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;
  const nextIndex = steps ? steps.findIndex((step) => !step.done) : -1;

  const visibleSteps = (steps || [])
    .map((step, index) => ({ step, index }))
    .filter(({ step }) => {
      if (filter === "open") return !step.done;
      if (filter === "done") return Boolean(step.done);
      return true;
    });

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <h2 className="text-2xl font-black uppercase">{t("roadmap_title")}</h2>
      </div>

      {totalPhases > 0 && (
        <RoadmapProgressCard
          t={t}
          percent={percent}
          doneTasks={doneTasks}
          totalTasks={totalTasks}
          donePhases={donePhases}
          totalPhases={totalPhases}
          filter={filter}
          onFilterChange={setFilter}
          hasSubTasks={totalTasks > 0}
          generatingTasks={generatingTasks}
          onGenerateTasks={generateSubTasks}
        />
      )}

      {loading ? (
        <div
          className="border-[3px] sm:border-4 border-black bg-white p-6 sm:p-10 flex flex-col items-center gap-5"
          style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
        >
          <Loader2 className="w-12 h-12 animate-spin" />
          <h3 className="text-2xl font-black uppercase text-center">{t("roadmap_generating")}</h3>
          <p className="font-bold text-black/60 text-center max-w-md">{t("roadmap_generating_sub")}</p>
        </div>
      ) : failed ? (
        <div
          className="border-[3px] sm:border-4 border-black bg-white p-5 sm:p-8 text-center space-y-4"
          style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
        >
          <p className="font-black uppercase text-xl">{t("roadmap_generating")}</p>
          <button
            type="button"
            onClick={generateRoadmap}
            className="bg-yellow-400 border-4 border-black font-black uppercase px-5 py-2.5 inline-flex items-center gap-2"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            <RefreshCw className="w-4 h-4" /> {t("roadmap_retry")}
          </button>
        </div>
      ) : totalPhases === 0 ? (
        <div
          className="border-[3px] sm:border-4 border-black bg-white p-5 sm:p-8 text-center space-y-4"
          style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
        >
          <p className="font-bold text-black/60">{t("project_roadmap_empty")}</p>
          <button
            type="button"
            onClick={generateRoadmap}
            className="bg-yellow-400 border-4 border-black font-black uppercase px-5 py-2.5 inline-flex items-center gap-2"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            <Sparkles className="w-4 h-4" /> {t("project_roadmap_generate")}
          </button>
        </div>
      ) : visibleSteps.length === 0 ? (
        <div
          className="border-[3px] sm:border-4 border-black bg-white p-5 sm:p-8 text-center"
          style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
        >
          <p className="font-bold text-black/60">{t("roadmap_filter_empty")}</p>
        </div>
      ) : (
        <ol className="space-y-3">
          {visibleSteps.map(({ step, index }, visibleIdx) => (
            <RoadmapStepItem
              key={index}
              step={step}
              index={index}
              isLast={visibleIdx === visibleSteps.length - 1}
              isCurrent={index === nextIndex}
              t={t}
              onToggleStep={() => toggleStep(index)}
              onToggleTask={(taskIndex) => toggleTask(index, taskIndex)}
              onAddTask={(title) => addTask(index, title)}
              onRemoveTask={(taskIndex) => removeTask(index, taskIndex)}
            />
          ))}
        </ol>
      )}

      <div
        className="border-[3px] sm:border-4 border-black bg-white p-4 sm:p-6 space-y-3"
        style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
      >
        <div>
          <p className="font-black uppercase text-lg">{t("roadmap_prompt_title")}</p>
          <p className="font-bold text-sm text-black/50">{t("roadmap_prompt_sub")}</p>
        </div>
        {prompt ? (
          <>
            <div className="bg-gray-50 border-[3px] border-black p-4 max-h-72 overflow-y-auto">
              <p className="font-bold text-sm leading-relaxed whitespace-pre-wrap">{prompt}</p>
            </div>
            <button
              type="button"
              onClick={copyPrompt}
              className={`${copied ? "bg-green-400" : "bg-yellow-400"} border-4 border-black font-black uppercase text-sm px-4 py-2 flex items-center gap-2`}
              style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
            >
              {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? t("copied") : t("copy")}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={generatePrompt}
            disabled={promptLoading}
            className="bg-white border-4 border-black font-black uppercase text-sm px-4 py-2.5 flex items-center gap-2 disabled:opacity-50"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            {promptLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> {t("roadmap_prompt_generating")}
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> {t("roadmap_prompt_btn")}
              </>
            )}
          </button>
        )}
      </div>

      {(onBack || onNewIdea) && (
        <div className="flex gap-4 flex-wrap">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="bg-white border-[3px] sm:border-4 border-black font-black uppercase text-sm px-4 py-3 sm:px-5 sm:py-4 flex items-center gap-2"
              style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
            >
              <ArrowLeft className="w-5 h-5" /> {t("back")}
            </button>
          )}
          {onNewIdea && (
            <button
              type="button"
              onClick={onNewIdea}
              className="flex-1 bg-pink-400 border-[3px] sm:border-4 border-black font-black text-base sm:text-xl py-3 sm:py-4 uppercase flex items-center justify-center gap-2 sm:gap-3 min-w-[180px] sm:min-w-[240px]"
              style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
            >
              {t("new_idea")} <Sparkles className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}