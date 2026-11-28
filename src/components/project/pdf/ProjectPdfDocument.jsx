import { pdfDateLabel } from "@/lib/projectPdf";
import { cleanPdfText } from "@/lib/pdfText";
import { formatScore } from "@/lib/scoring";
import {
  BODY,
  CheckRow,
  DashRow,
  INK,
  Kicker,
  LINE,
  MUTED,
  PAPER,
  Para,
  PitfallRow,
  PlayerRow,
  Quote,
  RoadmapColumns,
  SERIF,
  SectionTitle,
  StepRow,
  SubLabel,
  TwoColTable,
} from "@/components/project/pdf/PdfParts";
import { ChallengeBlock, DecisionBlock } from "@/components/project/pdf/PdfInvestorBlocks";

const formatMoney = (value, language) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  const formatted = new Intl.NumberFormat(language === "en" ? "en-GB" : "cs-CZ").format(Math.round(num));
  return language === "en" ? `${formatted} CZK` : `${formatted}\u00A0Kč`;
};

const verdictLabel = (t, verdict) => {
  if (verdict === "high") return t("verdict_high");
  if (verdict === "medium") return t("verdict_medium");
  if (verdict === "low") return t("verdict_low");
  return null;
};

export default function ProjectPdfDocument({ session, dossier, salesVariant, t, language }) {
  const copy = dossier || {};
  const score = Number.isFinite(Number(session.scores?.total)) ? Number(session.scores.total) : null;
  const steps = (session.roadmap || []).map((step) => ({
    title: step.title,
    done: step.done,
    meta: cleanPdfText([step.timeframe, step.cost].filter(Boolean).join("  ·  "), language),
  }));

  const facts = [
    { label: t("pdf_score_label"), value: score !== null ? `${formatScore(score, language)} / 10` : null },
    { label: t("pdf_difficulty"), value: session.difficulty ? t(`dash_difficulty_${session.difficulty}`) : null },
    { label: t("pdf_verdict"), value: verdictLabel(t, session.verdict) },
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
  const salesBody = String(salesVariant?.body || "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const salesCtas = salesVariant?.ctas || [];

  let section = 0;
  const num = () => String(++section).padStart(2, "0");

  return (
    <div
      id="project-pdf-root"
      data-pdf-brand="BRAINSTORE"
      data-pdf-meta={`${t("pdf_dossier")} · ${pdfDateLabel(language)}`}
      data-pdf-footer={copy.hook || session.idea_title}
      style={{ width: 794, boxSizing: "border-box", background: PAPER, color: INK, fontFamily: BODY }}
    >
      <div style={{ padding: "0 58px" }}>
        {/* Cover */}
        <div data-pdf-block style={{ paddingTop: 24 }}>
          <Kicker>{t("pdf_pitch")}</Kicker>
          <h1
            style={{
              fontFamily: SERIF,
              fontSize: 50,
              lineHeight: 1.12,
              fontWeight: 400,
              color: INK,
              margin: "12px 0 0",
            }}
          >
            {session.idea_title}
          </h1>
          {copy.hook && (
            <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 21, lineHeight: 1.45, color: MUTED, margin: "10px 0 0" }}>
              {copy.hook}
            </p>
          )}
          <div style={{ height: 1.5, background: LINE, marginTop: 28 }} />
        </div>

        <p
          data-pdf-block
          style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 1.65, color: INK, margin: 0, padding: "28px 0 6px" }}
        >
          {copy.pitch || session.idea_description || ""}
        </p>

        {facts.length > 0 && (
          <>
            <SubLabel>{t("pdf_economics")}</SubLabel>
            <TwoColTable rows={facts.map((fact) => ({ left: fact.label, right: fact.value, bold: true }))} leftWidth={230} />
          </>
        )}

        {challenge.title && <ChallengeBlock challenge={challenge} t={t} />}

        {why.length > 0 && (
          <>
            <SectionTitle num={num()} title={t("pdf_why")} />
            <TwoColTable rows={why.map((item) => ({ left: item.title, right: item.text, bold: true }))} leftWidth={250} />
          </>
        )}

        {(copy.play?.intro || playSteps.length > 0) && (
          <>
            <SectionTitle num={num()} title={t("pdf_play")} />
            <Para>{copy.play?.intro}</Para>
            <div style={{ height: 10 }} />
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
            <div style={{ height: 12 }} />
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
            <Quote label={copy.competition?.edge ? t("pdf_edge") : null} size={19}>
              {copy.competition?.edge}
            </Quote>
          </>
        )}

        {copy.bottom_line && (
          <div data-pdf-block style={{ marginTop: 36, borderTop: `1.5px solid ${LINE}`, paddingTop: 4 }}>
            <Quote label={t("pdf_recommendation")} size={21} color={INK}>
              {copy.bottom_line}
            </Quote>
          </div>
        )}

        {(decision.go?.length > 0 || decision.stop?.length > 0) && (
          <DecisionBlock decision={{ go: decision.go || [], stop: decision.stop || [] }} t={t} />
        )}

        {salesVariant?.headline && (
          <>
            <SectionTitle num={num()} title={t("pdf_sales_page")} />
            <div data-pdf-block style={{ paddingTop: 26 }}>
              <Kicker>{salesVariant.label}</Kicker>
              <p style={{ fontFamily: SERIF, fontSize: 34, lineHeight: 1.18, color: INK, margin: "10px 0 0" }}>
                {salesVariant.headline}
              </p>
              {salesVariant.subheadline && (
                <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 18, lineHeight: 1.5, color: MUTED, margin: "10px 0 0" }}>
                  {salesVariant.subheadline}
                </p>
              )}
            </div>
            {salesBody.map((line, index) => (
              <Para key={index}>{line}</Para>
            ))}
            {salesCtas.length > 0 && (
              <>
                <SubLabel>{t("pdf_ctas")}</SubLabel>
                {salesCtas.map((cta, index) => (
                  <DashRow key={index}>{cta}</DashRow>
                ))}
              </>
            )}
            <Quote label={t("pdf_offer")} size={17}>
              {salesVariant.offer}
            </Quote>
          </>
        )}

        {steps.length > 0 && (
          <>
            <SectionTitle num={num()} title={t("pdf_roadmap")} />
            <RoadmapColumns
              steps={steps}
              labels={{ done: t("pdf_rm_done"), now: t("pdf_rm_now"), next: t("pdf_rm_next") }}
            />
          </>
        )}

        {copy.tech_note && (
          <div data-pdf-block style={{ marginTop: 34, paddingBottom: 8 }}>
            <Kicker>{t("pdf_tech_note")}</Kicker>
            <p style={{ fontSize: 12.5, lineHeight: 1.7, color: MUTED, margin: "6px 0 0" }}>{copy.tech_note}</p>
          </div>
        )}
      </div>
    </div>
  );
}