import { pdfDateLabel } from "@/lib/projectPdf";
import { formatScore, totalScore } from "@/lib/scoring";
import { moneyLine } from "@/lib/archiveExport";
import { BODY, INK, Kicker, LINE, MUTED, PAPER, SERIF } from "@/components/project/pdf/PdfParts";

export default function ArchivePdfDocument({ sessions, t, language }) {
  return (
    <div
      id="archive-pdf-root"
      data-pdf-brand="BRAINSTORE"
      data-pdf-meta={`${t("archive_title")} · ${pdfDateLabel(language)}`}
      data-pdf-footer={`${sessions.length} ${t("pdf_projects")}`}
      style={{ width: 794, boxSizing: "border-box", background: PAPER, color: INK, fontFamily: BODY }}
    >
      <div style={{ padding: "0 58px" }}>
        <div data-pdf-block style={{ paddingTop: 24 }}>
          <Kicker>{t("archive_title")}</Kicker>
          <h1 style={{ fontFamily: SERIF, fontSize: 46, lineHeight: 1.14, fontWeight: 400, margin: "12px 0 0" }}>
            {t("pdf_portfolio_title")}
          </h1>
          <p style={{ fontSize: 14, color: MUTED, margin: "10px 0 0" }}>
            {sessions.length} {t("pdf_projects")} · {pdfDateLabel(language)}
          </p>
          <div style={{ height: 1.5, background: LINE, marginTop: 26 }} />
        </div>

        {sessions.map((session, index) => {
          const score = totalScore(session.scores);
          const steps = session.roadmap || [];
          const facts = [
            session.business_type,
            session.difficulty ? t(`dash_difficulty_${session.difficulty}`) : null,
            score !== null ? `${t("pdf_score_label")} ${formatScore(score, language)} / 10` : null,
            session.price_level ? `${t("pdf_price")}: ${session.price_level}` : null,
            moneyLine(session.cost_estimate, language) ? `${t("pdf_cost")}: ${moneyLine(session.cost_estimate, language)}` : null,
            moneyLine(session.profit_potential, language)
              ? `${t("pdf_profit")}: ${moneyLine(session.profit_potential, language)}`
              : null,
            session.time_to_first_sale ? `${t("pdf_first_sale")}: ${session.time_to_first_sale}` : null,
            steps.length > 0
              ? `${steps.filter((step) => step.done).length}/${steps.length} ${t("project_roadmap_progress")}`
              : null,
          ].filter(Boolean);

          return (
            <div
              key={session.id}
              data-pdf-block
              style={{ borderTop: `1px solid ${LINE}`, padding: "16px 0 14px", marginTop: index === 0 ? 20 : 0 }}
            >
              <Kicker>{String(index + 1).padStart(2, "0")}</Kicker>
              <h2 style={{ fontFamily: SERIF, fontSize: 24, lineHeight: 1.2, fontWeight: 400, margin: "6px 0 0" }}>
                {session.idea_title}
              </h2>
              {session.idea_description && (
                <p style={{ fontSize: 12.5, lineHeight: 1.6, color: MUTED, margin: "6px 0 0" }}>
                  {session.idea_description}
                </p>
              )}
              {facts.length > 0 && (
                <p style={{ fontSize: 11.5, lineHeight: 1.7, color: INK, margin: "8px 0 0" }}>
                  {facts.join("  ·  ")}
                </p>
              )}
              {session.scores?.summary && (
                <p style={{ fontSize: 11.5, lineHeight: 1.6, color: MUTED, margin: "4px 0 0" }}>
                  {session.scores.summary}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}