import { pdfDateLabel } from "@/lib/projectPdf";
import { cleanPdfText } from "@/lib/pdfText";
import { formatScore } from "@/lib/scoring";

const formatMoney = (value, language) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  const formatted = new Intl.NumberFormat(language === "en" ? "en-GB" : "cs-CZ").format(Math.round(num));
  return language === "en" ? `${formatted} CZK` : `${formatted}\u00A0Kč`;
};
import {
  ACCENT,
  BODY,
  Card,
  CheckRow,
  HEAD,
  INK,
  Kicker,
  MUTED,
  PAPER,
  Para,
  PitfallRow,
  PlayerRow,
  RoadmapRow,
  SHADOW_MD,
  SHADOW_SM,
  SectionTitle,
  StepRow,
  SubLabel,
  labelStyle,
} from "@/components/project/pdf/PdfParts";
import { ChallengeBlock, DecisionBlock } from "@/components/project/pdf/PdfInvestorBlocks";

const verdictLabel = (t, verdict) => {
  if (verdict === "high") return t("verdict_high");
  if (verdict === "medium") return t("verdict_medium");
  if (verdict === "low") return t("verdict_low");
  return null;
};

export default function ProjectPdfDocument({ session, dossier, t, language }) {
  const copy = dossier || {};
  const score = Number.isFinite(Number(session.scores?.total)) ? Number(session.scores.total) : null;
  const steps = session.roadmap || [];

  const coverMeta = [
    { label: t("pdf_score_label"), value: score !== null ? `${formatScore(score, language)} / 10` : null },
    { label: t("pdf_difficulty"), value: session.difficulty ? t(`dash_difficulty_${session.difficulty}`) : null },
    { label: t("pdf_verdict"), value: verdictLabel(t, session.verdict) },
  ].filter((item) => item.value);

  const stats = [
    { label: t("pdf_cost"), value: formatMoney(session.cost_estimate, language) },
    { label: t("pdf_profit"), value: formatMoney(session.profit_potential, language) },
    { label: t("pdf_price"), value: cleanPdfText(session.price_level, language) },
    { label: t("pdf_first_sale"), value: cleanPdfText(session.time_to_first_sale, language) },
  ].filter((item) => item.value);

  const why = copy.why || [];
  const playSteps = copy.play?.steps || [];
  const pitfalls = copy.pitfalls || [];
  const mustSolve = copy.must_solve || [];
  const players = copy.competition?.players || [];
  const challenge = copy.challenge || {};
  const decision = copy.decision || {};

  let section = 0;
  const num = () => String(++section).padStart(2, "0");

  return (
    <div
      id="project-pdf-root"
      style={{ width: 794, boxSizing: "border-box", background: PAPER, color: INK, fontFamily: BODY }}
    >
      {/* Cover */}
      <div
        data-pdf-block
        style={{
          background: INK,
          borderBottom: `6px solid ${ACCENT}`,
          padding: "40px 48px 30px",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span
            style={{
              ...labelStyle,
              background: ACCENT,
              color: INK,
              padding: "4px 10px",
              letterSpacing: "0.18em",
            }}
          >
            BRAINSTORE
          </span>
          <span style={{ ...labelStyle, color: "rgba(255,255,255,0.68)" }}>
            {t("pdf_dossier")} · {pdfDateLabel(language)}
          </span>
        </div>
        <h1
          style={{
            fontFamily: HEAD,
            fontSize: 36,
            lineHeight: 1.15,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: "#ffffff",
            margin: "22px 0 0",
          }}
        >
          {session.idea_title}
        </h1>
        {copy.hook && (
          <p style={{ fontFamily: HEAD, fontSize: 16.5, lineHeight: 1.5, color: ACCENT, margin: "12px 0 0" }}>
            {copy.hook}
          </p>
        )}
        {coverMeta.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: 36,
              marginTop: 24,
              paddingTop: 18,
              borderTop: "1.5px solid rgba(255,255,255,0.22)",
            }}
          >
            {coverMeta.map((item) => (
              <div key={item.label}>
                <p style={{ ...labelStyle, color: "rgba(255,255,255,0.6)", margin: 0 }}>{item.label}</p>
                <p
                  style={{
                    fontFamily: HEAD,
                    fontSize: 16,
                    fontWeight: 700,
                    lineHeight: 1.35,
                    color: "#ffffff",
                    margin: "4px 0 0",
                  }}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ padding: "0 48px" }}>
        {/* Pitch */}
        <div
          data-pdf-block
          style={{
            marginTop: 28,
            background: PAPER,
            border: `2.5px solid ${INK}`,
            borderLeft: `8px solid ${ACCENT}`,
            boxShadow: SHADOW_MD,
            padding: "20px 24px 22px",
          }}
        >
          <Kicker color={INK}>{t("pdf_pitch")}</Kicker>
          <p style={{ fontFamily: HEAD, fontSize: 16.5, lineHeight: 1.65, fontWeight: 500, color: INK, margin: "8px 0 0" }}>
            {copy.pitch || session.idea_description || ""}
          </p>
        </div>

        {/* Numbers */}
        {stats.length > 0 && (
          <div
            data-pdf-block
            style={{
              display: "grid",
              gridTemplateColumns: stats.length === 4 ? "repeat(2, 1fr)" : `repeat(${Math.min(stats.length, 2)}, 1fr)`,
              gap: 14,
              marginTop: 24,
            }}
          >
            {stats.map((stat) => (
              <div
                key={stat.label}
                style={{
                  background: PAPER,
                  border: `2.5px solid ${INK}`,
                  borderTop: `6px solid ${ACCENT}`,
                  boxShadow: SHADOW_SM,
                  padding: "16px 18px 18px",
                  boxSizing: "border-box",
                }}
              >
                <p style={{ ...labelStyle, margin: 0 }}>{stat.label}</p>
                <p
                  style={{
                    fontFamily: HEAD,
                    fontSize: 19,
                    fontWeight: 700,
                    lineHeight: 1.3,
                    margin: "6px 0 0",
                    color: INK,
                    wordBreak: "break-word",
                  }}
                >
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {challenge.title && <ChallengeBlock challenge={challenge} t={t} />}

        {why.length > 0 && (
          <>
            <SectionTitle num={num()} title={t("pdf_why")} />
            <div data-pdf-block style={{ display: "flex", gap: 14, paddingTop: 14 }}>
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
            <div style={{ height: 4 }} />
            {playSteps.map((step, index) => (
              <StepRow key={index} index={index + 1} title={step.title} text={step.text} />
            ))}
          </>
        )}

        {pitfalls.length > 0 && (
          <>
            <SectionTitle num={num()} title={t("pdf_pitfalls")} />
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
              <div
                data-pdf-block
                style={{
                  background: ACCENT,
                  border: `2.5px solid ${INK}`,
                  boxShadow: SHADOW_SM,
                  padding: "18px 22px 20px",
                  marginTop: 18,
                }}
              >
                <Kicker color="rgba(0,0,0,0.7)">{t("pdf_edge")}</Kicker>
                <p style={{ fontFamily: HEAD, fontSize: 15, lineHeight: 1.6, fontWeight: 700, color: INK, margin: "6px 0 0" }}>
                  {copy.competition.edge}
                </p>
              </div>
            )}
          </>
        )}

        {copy.bottom_line && (
          <div
            data-pdf-block
            style={{
              background: INK,
              color: "#ffffff",
              border: `3px solid ${INK}`,
              boxShadow: `6px 6px 0px ${ACCENT}`,
              padding: "24px 26px 26px",
              marginTop: 28,
            }}
          >
            <Kicker color={ACCENT}>{t("pdf_recommendation")}</Kicker>
            <p style={{ fontFamily: HEAD, fontSize: 17.5, lineHeight: 1.55, fontWeight: 500, color: "#ffffff", margin: "10px 0 0" }}>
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
          <div data-pdf-block style={{ marginTop: 26, paddingBottom: 8 }}>
            <Kicker>{t("pdf_tech_note")}</Kicker>
            <p style={{ fontSize: 13, lineHeight: 1.68, color: MUTED, margin: "6px 0 0" }}>{copy.tech_note}</p>
          </div>
        )}
      </div>
    </div>
  );
}