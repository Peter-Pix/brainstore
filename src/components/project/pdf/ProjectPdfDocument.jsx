import { SCORE_CRITERIA, formatScore, totalScore } from "@/lib/scoring";
import { formatMoney, verdictLabel } from "@/lib/research";
import { BOARD_SEATS } from "@/lib/board";
import { pdfDateLabel } from "@/lib/projectPdf";
import {
  ACCENT,
  BODY,
  Bullets,
  HEAD,
  INK,
  LINE,
  MONO,
  MUTED,
  Para,
  Row,
  Section,
  SubHead,
  SURFACE,
  labelStyle,
  paragraphs,
} from "@/components/project/pdf/PdfParts";

const scoreColor = (value) => (value >= 8 ? "#16a34a" : value >= 5 ? ACCENT : "#dc2626");

export default function ProjectPdfDocument({ session, variants = [], t, language }) {
  let counter = 0;
  const num = () => String(++counter).padStart(2, "0");

  const score = totalScore(session.scores);
  const steps = session.roadmap || [];
  const marketing = session.marketing_data || {};
  const verdict = verdictLabel(t, session.verdict);
  const summary = [session.verdict_reason, session.scores?.summary].filter(Boolean);
  const hasMarket = [
    session.target_audience,
    session.ideal_buyer,
    session.competition,
    session.market_gap,
    session.price_level,
    session.monetization,
  ].some(Boolean);
  const hasEconomics = [
    session.cost_estimate,
    session.profit_potential,
    session.time_to_first_sale,
    session.best_sales_channel,
  ].some(Boolean);
  const hasMarketing = [
    marketing.usps,
    marketing.tactics,
    marketing.viral_ideas,
    marketing.channels,
  ].some((list) => list?.length);
  const hasSales = variants.length > 0 || Boolean(session.ab_test_plan);
  const boardNotes = BOARD_SEATS.map((seat) => ({
    seat,
    text: session[seat.sectionField],
  })).filter((note) => note.text);
  const hasBoard = boardNotes.length > 0 || Boolean(session.board_master);

  return (
    <div
      id="project-pdf-root"
      style={{
        width: 794,
        boxSizing: "border-box",
        background: "#ffffff",
        color: INK,
        fontFamily: BODY,
        padding: "56px 56px 72px",
      }}
    >
      <div
        data-pdf-block
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `3px solid ${INK}`,
          paddingBottom: 8,
        }}
      >
        <span style={{ ...labelStyle, color: INK, letterSpacing: "0.18em" }}>
          {t("pdf_dossier")}
        </span>
        <span style={labelStyle}>
          {t("pdf_generated")} {pdfDateLabel(language)}
        </span>
      </div>

      <div data-pdf-block style={{ marginTop: 22 }}>
        <h1
          style={{
            fontFamily: HEAD,
            fontSize: 32,
            lineHeight: 1.12,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "-0.01em",
            margin: 0,
          }}
        >
          {session.idea_title}
        </h1>
        {session.idea_description && (
          <p style={{ fontSize: 12.5, lineHeight: 1.65, color: MUTED, marginTop: 12, margin: 0 }}>
            {session.idea_description}
          </p>
        )}
      </div>

      <div data-pdf-block style={{ height: 6, background: ACCENT, marginTop: 20 }} />

      <div data-pdf-block style={{ display: "flex", marginTop: 20, border: `2px solid ${INK}` }}>
        {[
          { label: t("pdf_score_label"), value: score !== null ? `${formatScore(score, language)} / 10` : "-" },
          { label: t("pdf_cost"), value: formatMoney(session.cost_estimate, "Kč") },
          { label: t("pdf_profit"), value: formatMoney(session.profit_potential, "Kč") },
          { label: t("pdf_first_sale"), value: session.time_to_first_sale || "-" },
        ].map((cell, index) => (
          <div
            key={cell.label}
            style={{
              flex: 1,
              padding: "10px 12px",
              borderLeft: index > 0 ? `2px solid ${INK}` : "none",
            }}
          >
            <p style={{ ...labelStyle, margin: 0 }}>{cell.label}</p>
            <p style={{ fontFamily: HEAD, fontSize: 14, fontWeight: 700, margin: "5px 0 0" }}>
              {cell.value}
            </p>
          </div>
        ))}
      </div>

      <div data-pdf-block style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
        {[
          t(`session_status_${session.status || "idea"}`),
          session.difficulty ? t(`dash_difficulty_${session.difficulty}`) : null,
          verdict,
        ]
          .filter(Boolean)
          .map((item) => (
            <span
              key={item}
              style={{
                border: `2px solid ${INK}`,
                padding: "3px 8px",
                fontSize: 9,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              {item}
            </span>
          ))}
      </div>

      {summary.length > 0 && (
        <>
          <Section num={num()} title={t("pdf_intro")} />
          {summary.map((text, index) => (
            <Para key={index}>{text}</Para>
          ))}
        </>
      )}

      {hasMarket && (
        <>
          <Section num={num()} title={t("pdf_market")} />
          <Row label={t("pdf_audience")}>{session.target_audience}</Row>
          <Row label={t("pdf_buyer")}>{session.ideal_buyer}</Row>
          <Row label={t("pdf_competition")}>{session.competition}</Row>
          <Row label={t("pdf_gap")}>{session.market_gap}</Row>
          <Row label={t("pdf_price")}>{session.price_level}</Row>
          <Row label={t("pdf_monetization")}>{session.monetization}</Row>
        </>
      )}

      {hasEconomics && (
        <>
          <Section num={num()} title={t("pdf_economics")} />
          <Row label={t("pdf_cost")}>{formatMoney(session.cost_estimate, "Kč")}</Row>
          <Row label={t("pdf_profit")}>{formatMoney(session.profit_potential, "Kč")}</Row>
          <Row label={t("pdf_first_sale")}>{session.time_to_first_sale}</Row>
          <Row label={t("pdf_channel")}>{session.best_sales_channel}</Row>
        </>
      )}

      {score !== null && (
        <>
          <Section num={num()} title={t("score_title")} />
          {SCORE_CRITERIA.map((criterion) => {
            const value = Number(session.scores[criterion.key]) || 0;
            return (
              <div
                key={criterion.key}
                data-pdf-block
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "6px 0" }}
              >
                <span style={{ width: 148, flexShrink: 0, ...labelStyle, paddingTop: 0 }}>
                  {t(criterion.labelKey)}
                </span>
                <span style={{ flex: 1, height: 7, background: SURFACE, border: `1px solid ${LINE}` }}>
                  <span
                    style={{
                      display: "block",
                      height: "100%",
                      width: `${value * 10}%`,
                      background: scoreColor(value),
                    }}
                  />
                </span>
                <span style={{ width: 26, textAlign: "right", fontSize: 12, fontWeight: 800 }}>
                  {value}
                </span>
              </div>
            );
          })}
          <div
            data-pdf-block
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: `2px solid ${INK}`,
              marginTop: 8,
              paddingTop: 8,
            }}
          >
            <span style={{ ...labelStyle, color: INK }}>{t("pdf_total")}</span>
            <span style={{ fontFamily: HEAD, fontSize: 18, fontWeight: 700 }}>
              {formatScore(score, language)} / 10
            </span>
          </div>
          <Para muted>
            {session.scores.basis === "archive"
              ? t("score_basis_archive").replace("{count}", String(session.scores.compared_with || 0))
              : t("score_basis_absolute")}
          </Para>
        </>
      )}

      {hasMarketing && (
        <>
          <Section num={num()} title={t("project_tab_marketing")} />
          {marketing.usps?.length > 0 && (
            <>
              <SubHead>{t("pdf_usps")}</SubHead>
              <Bullets items={marketing.usps} />
            </>
          )}
          {marketing.tactics?.length > 0 && (
            <>
              <SubHead>{t("pdf_tactics")}</SubHead>
              <Bullets items={marketing.tactics} />
            </>
          )}
          {marketing.viral_ideas?.length > 0 && (
            <>
              <SubHead>{t("pdf_viral")}</SubHead>
              <Bullets items={marketing.viral_ideas} />
            </>
          )}
          {marketing.channels?.length > 0 && (
            <>
              <SubHead>{t("pdf_channels")}</SubHead>
              <Bullets items={marketing.channels} />
            </>
          )}
        </>
      )}

      {hasSales && (
        <>
          <Section num={num()} title={t("project_tab_sales")} />
          {variants.length === 0 && <Para muted>{t("pdf_no_sales")}</Para>}
          {variants.map((variant) => (
            <div key={variant.id} style={{ marginTop: 16 }}>
              <div data-pdf-block style={{ display: "flex" }}>
                <span
                  style={{
                    background: INK,
                    color: "#fff",
                    fontSize: 9,
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    padding: "3px 8px",
                  }}
                >
                  {variant.label || t("pdf_variant")}
                </span>
              </div>
              {variant.headline && (
                <div
                  data-pdf-block
                  style={{
                    fontFamily: HEAD,
                    fontSize: 16,
                    fontWeight: 700,
                    lineHeight: 1.3,
                    marginTop: 10,
                  }}
                >
                  {variant.headline}
                </div>
              )}
              {variant.subheadline && (
                <div
                  data-pdf-block
                  style={{ fontSize: 11.5, lineHeight: 1.6, color: MUTED, marginTop: 6 }}
                >
                  {variant.subheadline}
                </div>
              )}
              {paragraphs(variant.body, /\n+/).map((text, index) => (
                <Para key={index}>{text}</Para>
              ))}
              {variant.ctas?.length > 0 && (
                <>
                  <SubHead>{t("pdf_ctas")}</SubHead>
                  {variant.ctas.map((cta, index) => (
                    <div
                      key={index}
                      data-pdf-block
                      style={{ display: "flex", gap: 8, padding: "3px 0", fontSize: 11.5 }}
                    >
                      <span style={{ fontWeight: 800, width: 16, flexShrink: 0 }}>{index + 1}.</span>
                      <span>{cta}</span>
                    </div>
                  ))}
                </>
              )}
              {variant.offer && (
                <>
                  <SubHead>{t("pdf_offer")}</SubHead>
                  <Para>{variant.offer}</Para>
                </>
              )}
              {variant.psychology?.length > 0 && (
                <>
                  <SubHead>{t("pdf_psychology")}</SubHead>
                  <Bullets items={variant.psychology} />
                </>
              )}
              {variant.us_market && (
                <>
                  <SubHead>{t("pdf_us_market")}</SubHead>
                  <Para>{variant.us_market}</Para>
                </>
              )}
              <div style={{ borderBottom: `1px solid ${LINE}`, marginTop: 18 }} />
            </div>
          ))}
          {session.ab_test_plan && (
            <>
              <SubHead>{t("sales_ab_plan")}</SubHead>
              {paragraphs(session.ab_test_plan, /\n+/).map((text, index) => (
                <Para key={index}>{text}</Para>
              ))}
            </>
          )}
        </>
      )}

      {steps.length > 0 && (
        <>
          <Section num={num()} title={t("project_tab_roadmap")} />
          {steps.map((step, index) => (
            <div
              key={index}
              data-pdf-block
              style={{
                display: "flex",
                gap: 12,
                padding: "9px 0",
                borderBottom: `1px solid ${LINE}`,
              }}
            >
              <div
                style={{
                  width: 20,
                  height: 20,
                  flexShrink: 0,
                  border: `2px solid ${INK}`,
                  background: step.done ? INK : "#fff",
                  color: step.done ? "#fff" : INK,
                  fontSize: 9,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {step.done ? "✓" : index + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 800 }}>{step.title}</div>
                {(step.timeframe || step.cost) && (
                  <div style={{ ...labelStyle, marginTop: 3 }}>
                    {[step.timeframe, step.cost].filter(Boolean).join(" · ")}
                  </div>
                )}
                {step.description && (
                  <p style={{ fontSize: 11, lineHeight: 1.55, marginTop: 4, margin: 0 }}>
                    {step.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </>
      )}

      {hasBoard && (
        <>
          <Section num={num()} title={t("pdf_board")} />
          {boardNotes.map((note) => (
            <div key={note.seat.id} style={{ marginTop: 12 }}>
              <SubHead>{t(note.seat.labelKey)}</SubHead>
              {paragraphs(note.text, /\n+/).map((text, index) => (
                <Para key={index}>{text}</Para>
              ))}
            </div>
          ))}
          {session.board_master && (
            <>
              <SubHead>{t("board_master_title")}</SubHead>
              {paragraphs(session.board_master, /\n+/).map((text, index) => (
                <Para key={index}>{text}</Para>
              ))}
            </>
          )}
        </>
      )}

      {session.final_prompt && (
        <>
          <Section num={num()} title={t("pdf_prompt")} />
          {paragraphs(session.final_prompt, /\n/).map((text, index) => (
            <div
              key={index}
              data-pdf-block
              style={{
                fontFamily: MONO,
                fontSize: 10,
                lineHeight: 1.6,
                whiteSpace: "pre-wrap",
                background: SURFACE,
                padding: "0 12px",
              }}
            >
              {text}
            </div>
          ))}
        </>
      )}

      <div
        data-pdf-block
        style={{
          marginTop: 32,
          paddingTop: 10,
          borderTop: `3px solid ${INK}`,
          display: "flex",
          justifyContent: "space-between",
          ...labelStyle,
        }}
      >
        <span>Brainstore</span>
        <span>{session.idea_title}</span>
      </div>
    </div>
  );
}