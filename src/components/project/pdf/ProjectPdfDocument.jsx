import { formatMoney, verdictLabel } from "@/lib/research";
import { formatScore, totalScore } from "@/lib/scoring";
import { pdfDateLabel } from "@/lib/projectPdf";
import { cleanPdfText } from "@/lib/pdfText";
import { ChallengeBlock, DecisionBlock } from "@/components/project/pdf/PdfInvestorBlocks";
import {
  ACCENT,
  BODY,
  Card,
  CheckRow,
  HEAD,
  INK,
  Kicker,
  PAPER,
  Para,
  PitfallRow,
  PlayerRow,
  RoadmapRow,
  SURFACE,
  SectionTitle,
  Stat,
  StepRow,
  SubLabel,
  labelStyle,
} from "@/components/project/pdf/PdfParts";

export default function ProjectPdfDocument({ session, dossier, t, language }) {
  const copy = dossier || {};
  const score = totalScore(session.scores);
  const why = copy.why || [];
  const pitfalls = copy.pitfalls || [];
  const playSteps = copy.play?.steps || [];
  const mustSolve = copy.must_solve || [];
  const players = copy.competition?.players || [];
  const steps = session.roadmap || [];

  let counter = 0;
  const num = () => String(++counter).padStart(2, "0");

  const coverMeta = [
    { label: t("pdf_score_label"), value: score !== null ? `${formatScore(score, language)} / 10` : null },
    { label: t("pdf_status"), value: session.status === "completed" ? t("pdf_status_completed") : t("pdf_status_draft") },
    { label: t("pdf_difficulty"), value: session.difficulty ? t(`dash_difficulty_${session.difficulty}`) : null },
    { label: t("pdf_verdict"), value: verdictLabel(t, session.verdict) },
  ].filter((item) => item.value);

  const stats = [
    { label: t("pdf_cost"), value: formatMoney(session.cost_estimate, "Kč") },
    { label: t("pdf_profit"), value: formatMoney(session.profit_potential, "Kč") },
    { label: t("pdf_price"), value: copy.facts?.price || cleanPdfText(session.price_level, language) },
    { label: t("pdf_first_sale"), value: copy.facts?.first_sale || cleanPdfText(session.time_to_first_sale, language) },
  ].filter((stat) => stat.value && stat.value !== "-" && stat.value.trim());
  const challenge = copy.challenge || {};
  const decision = copy.decision || {};

  return (
    <div
      id="project-pdf-root"
      style={{ width: 794, boxSizing: "border-box", background: PAPER, color: INK, fontFamily: BODY }}
    >
      {/* Cover */}
      <div data-pdf-block style={{ background: INK, padding: "44px 52px 36px", color: "#ffffff" }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ ...labelStyle, color: ACCENT, letterSpacing: "0.22em" }}>BRAINSTORE</span>
          <span style={{ ...labelStyle, color: "rgba(255,255,255,0.6)" }}>
            {t("pdf_dossier")} · {pdfDateLabel(language)}
          </span>
        </div>
        <h1
          style={{
            fontFamily: HEAD,
            fontSize: 40,
            lineHeight: 1.12,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: "#ffffff",
            margin: "30px 0 0",
          }}
        >
          {session.idea_title}
        </h1>
        {copy.hook && (
          <p style={{ fontFamily: HEAD, fontSize: 16, lineHeight: 1.5, color: ACCENT, margin: "16px 0 0" }}>
            {copy.hook}
          </p>
        )}
        <div style={{ display: "flex", gap: 32, marginTop: 30, paddingTop: 18, borderTop: "1px solid rgba(255,255,255,0.25)" }}>
          {coverMeta.map((item) => (
            <div key={item.label}>
              <p style={{ ...labelStyle, color: "rgba(255,255,255,0.55)", margin: 0 }}>{item.label}</p>
              <p style={{ fontFamily: HEAD, fontSize: 14, fontWeight: 700, lineHeight: 1.4, color: "#ffffff", margin: "4px 0 0" }}>
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "0 52px" }}>
        {/* Pitch */}
        <div data-pdf-block style={{ marginTop: 32, borderLeft: `4px solid ${ACCENT}`, padding: "2px 0 2px 18px" }}>
          <Kicker>{t("pdf_pitch")}</Kicker>
          <p style={{ fontFamily: HEAD, fontSize: 16, lineHeight: 1.6, fontWeight: 500, margin: "8px 0 0" }}>
            {copy.pitch || session.idea_description || ""}
          </p>
        </div>

        {/* Numbers */}
        {stats.length > 0 && (
          <div
            data-pdf-block
            style={{ display: "flex", flexWrap: "wrap", background: SURFACE, padding: "10px 16px 12px", marginTop: 32 }}
          >
            {stats.map((stat) => (
              <Stat key={stat.label} {...stat} />
            ))}
          </div>
        )}

        {challenge.title && <ChallengeBlock challenge={challenge} t={t} />}

        {why.length > 0 && (
          <>
            <SectionTitle num={num()} title={t("pdf_why")} />
            <div data-pdf-block style={{ display: "flex", gap: 14, paddingTop: 16 }}>
              {why.map((item, index) => (
                <Card key={index} index={String(index + 1).padStart(2, "0")} title={item.title} text={item.text} />
              ))}
            </div>
          </>
        )}

        {(copy.play?.intro || playSteps.length > 0) && (
          <>
            <SectionTitle num={num()} title={t("pdf_play")} />
            <Para>{copy.play?.intro}</Para>
            <div style={{ height: 6 }} />
            {playSteps.map((step, index) => (
              <StepRow key={index} index={index + 1} title={step.title} text={step.text} />
            ))}
          </>
        )}

        {pitfalls.length > 0 && (
          <>
            <SectionTitle num={num()} title={t("pdf_pitfalls")} />
            <div style={{ height: 6 }} />
            {pitfalls.map((item, index) => (
              <PitfallRow key={index} title={item.title} text={item.text} />
            ))}
          </>
        )}

        {mustSolve.length > 0 && (
          <>
            <SectionTitle num={num()} title={t("pdf_must_solve")} />
            <div style={{ height: 4 }} />
            {mustSolve.map((item, index) => (
              <CheckRow key={index}>{item}</CheckRow>
            ))}
          </>
        )}

        {(copy.competition?.summary || players.length > 0 || copy.competition?.edge) && (
          <>
            <SectionTitle num={num()} title={t("pdf_competition")} />
            <Para>{copy.competition?.summary}</Para>
            {players.length > 0 && <SubLabel>{t("pdf_players")}</SubLabel>}
            {players.map((player, index) => (
              <PlayerRow key={index} name={player.name} note={player.note} />
            ))}
            {copy.competition?.edge && (
              <div data-pdf-block style={{ background: ACCENT, padding: "16px 20px 18px", marginTop: 18 }}>
                <Kicker color="rgba(0,0,0,0.6)">{t("pdf_edge")}</Kicker>
                <p style={{ fontFamily: HEAD, fontSize: 14, lineHeight: 1.55, fontWeight: 500, margin: "6px 0 0" }}>
                  {copy.competition.edge}
                </p>
              </div>
            )}
          </>
        )}

        {copy.bottom_line && (
          <div data-pdf-block style={{ background: INK, color: "#ffffff", padding: "22px 26px 26px", marginTop: 34 }}>
            <Kicker color={ACCENT}>{t("pdf_recommendation")}</Kicker>
            <p style={{ fontFamily: HEAD, fontSize: 17, lineHeight: 1.55, fontWeight: 500, color: "#ffffff", margin: "10px 0 0" }}>
              {copy.bottom_line}
            </p>
          </div>
        )}

        {(decision.go?.length > 0 || decision.stop?.length > 0) && (
          <DecisionBlock decision={{ go: decision.go || [], stop: decision.stop || [] }} t={t} />
        )}

        {steps.length > 0 && (
          <>
            <SectionTitle num={num()} title={t("pdf_roadmap")} />
            <div style={{ height: 6 }} />
            {steps.map((step, index) => (
              <RoadmapRow
                key={index}
                index={String(index + 1)}
                done={step.done}
                title={step.title}
                description={step.description}
                meta={cleanPdfText([step.timeframe, step.cost].filter(Boolean).join("  ·  "), language)}
              />
            ))}
          </>
        )}

        {copy.tech_note && (
          <div data-pdf-block style={{ marginTop: 30, paddingBottom: 4 }}>
            <Kicker>{t("pdf_tech_note")}</Kicker>
            <p style={{ fontSize: 11, lineHeight: 1.65, color: "#5f5f5a", margin: "4px 0 0" }}>{copy.tech_note}</p>
          </div>
        )}
      </div>
    </div>
  );
}