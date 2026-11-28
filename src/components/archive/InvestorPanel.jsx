import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Loader2, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { askInvestor } from "@/lib/investor";
import { formatScore, rescoreAll, totalScore } from "@/lib/scoring";

const RANK_STYLES = ["bg-yellow-400", "bg-stone-200", "bg-orange-200"];

export default function InvestorPanel({ sessions, t, language, onRescored }) {
  const [open, setOpen] = useState(false);
  const [verdict, setVerdict] = useState(null);
  const [busy, setBusy] = useState(false);
  const [rescoring, setRescoring] = useState(false);
  const [progress, setProgress] = useState(null);

  const run = async () => {
    setBusy(true);
    try {
      const result = await askInvestor({ sessions, language });
      setVerdict(result);
      setOpen(true);
    } catch (error) {
      toast.error(t("error_generic"));
    }
    setBusy(false);
  };

  const rescore = async () => {
    setRescoring(true);
    setProgress({ done: 0, total: sessions.length });
    try {
      const updated = await rescoreAll({
        sessions,
        language,
        onProgress: (done, total) => setProgress({ done, total }),
      });
      if (onRescored) onRescored(updated);
      toast.success(t("score_rescored"));
    } catch (error) {
      toast.error(t("error_generic"));
    }
    setRescoring(false);
    setProgress(null);
  };

  return (
    <div className="border-4 border-black bg-white mb-4 sm:mb-6" style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}>
      <div className="flex flex-wrap items-center gap-2 bg-black text-white px-3 py-2">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex items-center gap-2 font-black uppercase text-xs flex-1 text-left min-w-0"
        >
          <TrendingUp className="w-4 h-4 flex-shrink-0" />
          <span className="truncate">{t("investor_title")}</span>
          <span className="bg-white/20 font-black text-[10px] px-1.5 py-0.5 tabular-nums flex-shrink-0">
            {sessions.length}
          </span>
          <ChevronDown className={`w-4 h-4 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={run}
            disabled={busy || rescoring || sessions.length === 0}
            className="bg-yellow-400 text-black border-[3px] border-white font-black uppercase text-[10px] px-2 py-1.5 flex items-center gap-1.5 disabled:opacity-60"
          >
            {busy && <Loader2 className="w-3 h-3 animate-spin" />}
            {busy ? t("investor_running") : t("investor_run")}
          </button>
          <button
            type="button"
            onClick={rescore}
            disabled={busy || rescoring || sessions.length === 0}
            className="bg-white text-black border-[3px] border-white font-black uppercase text-[10px] px-2 py-1.5 flex items-center gap-1.5 disabled:opacity-60"
          >
            {rescoring && <Loader2 className="w-3 h-3 animate-spin" />}
            {rescoring ? t("score_rescoring") : t("score_rescore_all")}
          </button>
        </div>
      </div>

      {open && (
        <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">
          <p className="font-bold text-xs sm:text-sm text-black/50">
            {t("investor_scope").replace("{count}", String(sessions.length))}
          </p>

          {progress && (
            <p className="font-black text-[11px] uppercase tabular-nums">
              {t("score_rescoring")} {progress.done} / {progress.total}
            </p>
          )}

          {!verdict && (
            <p className="font-bold text-sm text-black/50">
              {busy ? t("investor_running") : t("investor_sub")}
            </p>
          )}

          {verdict && (
            <>
              {verdict.intro && <p className="font-bold text-sm leading-relaxed">{verdict.intro}</p>}

              {verdict.picks.length === 0 ? (
                <p className="font-bold text-sm text-black/50">{t("investor_none")}</p>
              ) : (
                <div className="space-y-3">
                  {verdict.picks.map((pick, index) => {
                    const score = totalScore(pick.session.scores);
                    return (
                      <div
                        key={pick.session.id}
                        className="border-[3px] border-black"
                        style={{ boxShadow: "3px 3px 0px 0px rgba(0,0,0,1)" }}
                      >
                        <div
                          className={`flex items-center justify-between gap-2 border-b-[3px] border-black px-2.5 py-2 ${RANK_STYLES[index] || "bg-white"}`}
                        >
                          <span className="font-black uppercase text-[11px] flex-shrink-0">#{index + 1}</span>
                          <Link
                            to={`/projekt/${pick.session.id}`}
                            className="font-black uppercase text-xs sm:text-sm underline decoration-2 underline-offset-2 truncate hover:no-underline min-w-0"
                          >
                            {pick.session.idea_title}
                          </Link>
                          {score !== null && (
                            <span className="bg-black text-white font-black text-[10px] px-1.5 py-0.5 tabular-nums flex-shrink-0">
                              {formatScore(score, language)}
                            </span>
                          )}
                        </div>
                        <div className="p-2.5 space-y-2">
                          {[
                            { label: t("investor_why"), value: pick.why },
                            { label: t("investor_risk"), value: pick.risk },
                            { label: t("investor_action"), value: pick.action },
                          ]
                            .filter((item) => item.value)
                            .map((item) => (
                              <div key={item.label}>
                                <p className="font-black text-[10px] uppercase text-black/45">{item.label}</p>
                                <p className="font-bold text-sm leading-relaxed break-words">{item.value}</p>
                              </div>
                            ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {verdict.conclusion && (
                <div className="bg-yellow-400 border-[3px] border-black p-2.5 sm:p-3">
                  <p className="font-black text-[10px] uppercase mb-1">{t("investor_conclusion")}</p>
                  <p className="font-bold text-sm leading-relaxed break-words">{verdict.conclusion}</p>
                </div>
              )}

              <button
                type="button"
                onClick={run}
                disabled={busy}
                className="border-[3px] border-black bg-white font-black uppercase text-[11px] px-3 py-2 flex items-center gap-1.5 hover:bg-yellow-400 disabled:opacity-50"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {busy ? t("investor_running") : t("score_rescore")}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}