import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Check, CheckCircle, Clock, Copy, Loader2, RefreshCw, Sparkles, Wallet } from "lucide-react";
import { toast } from "sonner";

const languageName = (language) =>
  language === "cs" ? "Czech" : language === "pl" ? "Polish" : "English";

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
  const [promptLoading, setPromptLoading] = useState(false);
  const [copied, setCopied] = useState(false);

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
${constitution ? `\nPROJECT CONSTITUTION (binding decisions of the board, follow them):\n${constitution}\n` : ""}
RULES:
- 6 to 10 concrete steps in the right order, from nothing to the first sale and what to do right after it (landing page live, sales page copy, demo video, payments, first outreach, ads, follow-up).
- Each step: what exactly to do, how long it takes and what it costs in CZK.
- Follow what works on the US market today. Be specific, no fluff, no generic advice.
- The last step is closing the first sale and the immediate next move.

Return JSON { steps: [ { title, description, timeframe, cost } ] }.`,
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
                  cost: { type: "string" }
                }
              }
            }
          }
        }
      });
      const normalized = (result.steps || []).map((step) => ({ ...step, done: false }));
      setSteps(normalized);
      await persist({ roadmap: normalized, status: "completed" });
    } catch (error) {
      setFailed(true);
    }
    setLoading(false);
  };

  const toggleStep = async (index) => {
    const next = steps.map((step, i) => (i === index ? { ...step, done: !step.done } : step));
    setSteps(next);
    await persist({ roadmap: next });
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
${constitution ? `\nPROJECT CONSTITUTION (binding decisions of the board, follow them):\n${constitution}\n` : ""}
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
          properties: { prompt: { type: "string" } }
        }
      });
      setPrompt(result.prompt);
      await persist({ final_prompt: result.prompt, status: "completed" });
    } catch (error) {
      toast.error(t("generating_prompt"));
    }
    setPromptLoading(false);
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    toast.success(t("copied"));
    setTimeout(() => setCopied(false), 2000);
  };

  const total = steps?.length || 0;
  const doneCount = steps?.filter((step) => step.done).length || 0;
  const nextIndex = steps ? steps.findIndex((step) => !step.done) : -1;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <h2 className="text-2xl font-black uppercase">{t("roadmap_title")}</h2>
        {total > 0 && (
          <p className="font-black text-xs uppercase text-black/60">
            {doneCount}/{total} {t("project_roadmap_progress")}
          </p>
        )}
      </div>

      {total > 0 && (
        <div className="h-6 border-4 border-black bg-white overflow-hidden">
          <div
            className="h-full bg-green-400 transition-all duration-300"
            style={{ width: `${Math.round((doneCount / total) * 100)}%` }}
          />
        </div>
      )}

      {loading ? (
        <div
          className="border-4 border-black bg-white p-10 flex flex-col items-center gap-5"
          style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
        >
          <Loader2 className="w-12 h-12 animate-spin" />
          <h3 className="text-2xl font-black uppercase text-center">{t("roadmap_generating")}</h3>
          <p className="font-bold text-black/60 text-center max-w-md">{t("roadmap_generating_sub")}</p>
        </div>
      ) : failed ? (
        <div
          className="border-4 border-black bg-white p-8 text-center space-y-4"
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
      ) : total === 0 ? (
        <div
          className="border-4 border-black bg-white p-8 text-center space-y-4"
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
      ) : (
        <ol className="space-y-3">
          {steps.map((step, i) => {
            const isDone = Boolean(step.done);
            const isCurrent = i === nextIndex;
            return (
              <li key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => toggleStep(i)}
                    aria-pressed={isDone}
                    aria-label={step.title}
                    className={`w-10 h-10 border-4 border-black flex items-center justify-center font-black flex-shrink-0 ${
                      isDone ? "bg-green-400" : isCurrent ? "bg-yellow-400" : "bg-white"
                    }`}
                    style={{ boxShadow: "3px 3px 0px 0px rgba(0,0,0,1)" }}
                  >
                    {isDone ? <Check className="w-5 h-5" /> : i + 1}
                  </button>
                  {i < total - 1 && (
                    <div className={`w-1 flex-1 my-1 ${isDone ? "bg-green-400" : "bg-black/20"}`} />
                  )}
                </div>

                <div
                  className={`flex-1 border-4 border-black p-4 mb-1 ${
                    isDone ? "bg-green-50" : isCurrent ? "bg-yellow-50" : "bg-white"
                  }`}
                  style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
                >
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <p
                      className={`font-black uppercase leading-tight ${
                        isDone ? "line-through text-black/50" : ""
                      }`}
                    >
                      {step.title}
                    </p>
                    {isCurrent && (
                      <span className="bg-yellow-400 border-[3px] border-black font-black text-[10px] uppercase px-2 py-0.5">
                        {t("project_roadmap_next")}
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-sm text-black/70 mt-1 leading-relaxed">{step.description}</p>
                  <div className="flex gap-2 flex-wrap mt-2">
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
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <div
        className="border-4 border-black bg-white p-6 space-y-3"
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
              className="bg-white border-4 border-black font-black uppercase px-5 py-4 flex items-center gap-2"
              style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
            >
              <ArrowLeft className="w-5 h-5" /> {t("back")}
            </button>
          )}
          {onNewIdea && (
            <button
              type="button"
              onClick={onNewIdea}
              className="flex-1 bg-pink-400 border-4 border-black font-black text-xl py-4 uppercase flex items-center justify-center gap-3 min-w-[240px]"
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