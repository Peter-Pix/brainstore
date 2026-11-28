import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Loader2, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { askInvestor } from "@/lib/investor";
import { formatScore, totalScore } from "@/lib/scoring";

const RANK_STYLES = ["bg-yellow-400", "bg-stone-200", "bg-orange-200"];

export default function InvestorPanel({ sessions, t, language }) {
  const [open, setOpen] = useState(false);
  const [verdict, setVerdict] = useState(null);
  const [busy, setBusy] = useState(false);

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

  return (
    <div
      className="border-4 border-black bg-white mb-6"
      style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
    >
      <div className="flex items-center justify-between gap-2 bg-black text-white px-4 py-2">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex items-center gap-2 font-black uppercase text-xs flex-1 text-left"
        >
          <TrendingUp className="w-4 h-4" />
          {t("investor_title")}
          <ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {!verdict && (
          <button
            type="button"
            onClick={run}
            disabled={busy}
            className="bg-yellow-400 text-black border-[3px] border-white font-black uppercase text-[11px] px-3 py-1.5 flex items-center gap-1.5 disabled:opacity-60"
          >
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {busy ? t("investor_running") : t("investor_run")}
          </button>
        )}
      </div>

      {open && (
        <div className="p-4 space-y-4">
          {!verdict && (
            <p className="font-bold text-sm text-black/50">
              {busy ? t("investor_running") : t("investor_sub")}
            </p>
          )}

          {verdict && (
            <>
              {verdict.intro && (
                <p className="font-bold text-sm leading-relaxed">{verdict.intro}</p>
              )}

              {verdict.picks.length === 0 ? (
                <p className="font-bold text-sm text-black/50">{t("investor_none")}</p>
              ) : (
                <div className="space-y-3">
                  {verdict.picks.map((pick, index) => {
                    const score = totalScore(pick.session.scores);
                    return (
                      <div
                        key={pick.session.id}
                        className="border-4 border-black"
                        style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
                      >
                        <div
                          className={`flex items-center justify-between gap-2 border-b-4 border-black px-3 py-2 ${RANK_STYLES[index] || "bg-white"}`}
                        >
                          <span className="font-black uppercase text-[11px] flex-shrink-0">
                            #{index + 1}
                          </span>
                          <Link
                            to={`/projekt/${pick.session.id}`}
                            className="font-black uppercase text-sm underline decoration-2 underline-offset-2 truncate hover:no-underline"
                          >
                            {pick.session.idea_title}
                          </Link>
                          {score !== null && (
                            <span className="bg-black text-white font-black text-[10px] px-1.5 py-0.5 tabular-nums flex-shrink-0">
                              {formatScore(score, language)}
                            </span>
                          )}
                        </div>
                        <div className="p-3 space-y-2">
                          {[
                            { label: t("investor_why"), value: pick.why },
                            { label: t("investor_risk"), value: pick.risk },
                            { label: t("investor_action"), value: pick.action },
                          ]
                            .filter((item) => item.value)
                            .map((item) => (
                              <div key={item.label}>
                                <p className="font-black text-[10px] uppercase text-black/45">
                                  {item.label}
                                </p>
                                <p className="font-bold text-sm leading-relaxed">{item.value}</p>
                              </div>
                            ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {verdict.conclusion && (
                <div className="bg-yellow-400 border-[3px] border-black p-3">
                  <p className="font-black text-[10px] uppercase mb-1">
                    {t("investor_conclusion")}
                  </p>
                  <p className="font-bold text-sm leading-relaxed">{verdict.conclusion}</p>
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