import { VERDICT_STYLES, verdictLabel } from "@/lib/research";
import { formatScore, totalScore } from "@/lib/scoring";

export default function ProjectHeader({ session, t, language }) {
  const steps = session.roadmap || [];
  const done = steps.filter((step) => step.done).length;
  const verdict = verdictLabel(t, session.verdict);
  const score = totalScore(session.scores);

  return (
    <div
      className="border-[3px] sm:border-4 border-black bg-white p-4 sm:p-6"
      style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
    >
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-black uppercase leading-tight break-words">{session.idea_title}</h1>
          {session.idea_description && (
            <p className="font-bold text-black/60 mt-2 max-w-2xl">{session.idea_description}</p>
          )}
        </div>
        <div className="flex gap-2 flex-wrap">
          {score !== null ? (
            <span className="bg-black text-white border-[3px] border-black font-black text-[11px] uppercase px-2.5 py-1 tabular-nums">
              {formatScore(score, language)} / 10
            </span>
          ) : (
            verdict && (
              <span
                className={`${VERDICT_STYLES[session.verdict] || "bg-white"} border-[3px] border-black font-black text-[11px] uppercase px-2.5 py-1`}
              >
                {verdict}
              </span>
            )
          )}
          {steps.length > 0 && (
            <span className="bg-yellow-400 border-[3px] border-black font-black text-[11px] uppercase px-2.5 py-1">
              {done}/{steps.length} {t("project_roadmap_progress")}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}