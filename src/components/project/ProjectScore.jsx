import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Gauge, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  SCORE_CRITERIA,
  buildArchiveContext,
  formatScore,
  scoreProject,
  totalScore,
} from "@/lib/scoring";

const barColor = (value) => {
  if (value >= 8) return "bg-green-400";
  if (value >= 5) return "bg-yellow-400";
  return "bg-red-400";
};

export default function ProjectScore({ session, t, language, onUpdate }) {
  const [busy, setBusy] = useState(false);
  const total = totalScore(session.scores);
  const hasScores = total !== null;

  const run = async () => {
    setBusy(true);
    try {
      const sessions = await base44.entities.IdeaSession.list("-created_date", 100);
      const archive = buildArchiveContext(sessions, session.id);
      const scores = await scoreProject({ session, archive, language });
      await onUpdate({ scores });
      toast.success(t("score_saved"));
    } catch (error) {
      toast.error(t("error_generic"));
    }
    setBusy(false);
  };

  return (
    <div
      className="border-4 border-black bg-white"
      style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
    >
      <div className="bg-black text-white px-4 py-2.5 flex items-center justify-between gap-2">
        <p className="font-black uppercase text-xs tracking-wider flex items-center gap-2">
          <Gauge className="w-4 h-4" /> {t("score_title")}
        </p>
        {hasScores && (
          <p className="font-black text-sm tabular-nums">
            {formatScore(total, language)} / 10
          </p>
        )}
      </div>

      <div className="p-4 space-y-4 sm:p-5">
        {hasScores ? (
          <>
            <div className="space-y-3">
              {SCORE_CRITERIA.map((criterion) => {
                const value = Number(session.scores[criterion.key]) || 0;
                return (
                  <div key={criterion.key}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-black text-[11px] uppercase">{t(criterion.labelKey)}</p>
                      <p className="font-black text-sm tabular-nums">{value}</p>
                    </div>
                    <div className="h-2.5 border-[3px] border-black bg-white mt-1">
                      <div className={barColor(value)} style={{ width: `${value * 10}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {session.scores.summary && (
              <p className="font-bold text-sm leading-relaxed text-black/70">
                {session.scores.summary}
              </p>
            )}

            <p className="font-bold text-[11px] text-black/45">
              {session.scores.basis === "archive"
                ? t("score_basis_archive").replace(
                    "{count}",
                    String(session.scores.compared_with || 0)
                  )
                : t("score_basis_absolute")}
            </p>
          </>
        ) : (
          <p className="font-bold text-sm text-black/50">{t("score_empty")}</p>
        )}

        <div className="flex items-start gap-3 flex-wrap">
          <button
            type="button"
            onClick={run}
            disabled={busy}
            className="bg-yellow-400 border-4 border-black font-black uppercase text-xs px-4 py-2.5 flex items-center gap-2 disabled:opacity-50"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {busy ? t("score_scoring") : hasScores ? t("score_rescore") : t("score_btn")}
          </button>
          <p className="font-bold text-[11px] text-black/45 max-w-xs leading-relaxed">
            {t("score_archive_note")}
          </p>
        </div>
      </div>
    </div>
  );
}