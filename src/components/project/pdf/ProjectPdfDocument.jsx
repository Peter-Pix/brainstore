import { formatMoney, verdictLabel } from "@/lib/research";
import { formatScore, totalScore } from "@/lib/scoring";
import { pdfDateLabel } from "@/lib/projectPdf";
import {
  ACCENT,
  BODY,
  Band,
  Card,
  CheckRow,
  HEAD,
  INK,
  Kicker,
  LINE,
  MONO,
  MUTED,
  PAPER,
  Para,
  PlayerRow,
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
  const steps = (session.roadmap || []).slice(0, 6);

  let counter = 0;
  const num = () => String(++counter).padStart(2, "0");

  const coverMeta = [
    { label: t("pdf_score_label"), value: score !== null ? `${formatScore(score, language)} / 10` : null },
    { label: t("pdf_status"), value: t(`session_status_${session.status || "idea"}`) },
    { label: t("pdf_difficulty"), value: session.difficulty ? t(`dash_difficulty_${session.difficulty}`) : null },
    { label: t("pdf_verdict"), value: verdictLabel(t, session.verdict) },
  ].filter((item) => item.value);

  const stats = [
    { label: t("pdf_cost"), value: formatMoney(session.cost_estimate, "Kč"), small: true },
    { label: t("pdf_profit"), value: formatMoney(session.profit_potential, "Kč"), small: true },
    { label: t("pdf_price"), value: session.price_level || "-", small: true },
    { label: t("pdf_first_sale"), value: session.time_to_first_sale || "-", small: true },
  ];

  return (
    <div
      id="project-pdf-root"
      style={{
        width: 794,
        boxSizing: "border-box",
        background: PAPER,
        color: INK,
        fontFamily: BODY,
        padding: 0,
      }}
    >
      {/* Cover */}
      <Band tone="ink" pad="40px 52px 32px">
        <div data-pdf-block>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ ...labelStyle, color: ACCENT, letterSpacing: "0.22em" }}>BRAINSTORE</span>
            <span style={{ ...labelStyle, color: "rgba(255,255,255,0.55)" }}>
              {t("pdf_dossier")} · {pdfDateLabel(language)}
            </span>
          </div>

          <h1
            style={{
              fontFamily: HEAD,
              fontSize: 38,
              lineHeight: 1.05,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: "#ffffff",
              margin: "26px 0 0",
              maxWidth: 600,
            }}
          >
            {session.idea_title}
          </h1>

          {copy.hook && (
            <p
              style={{
                fontFamily: HEAD,
                fontSize: 15,
                lineHeight: 1.45,
                fontWeight: 500,
                color: ACCENT,
                margin: "18px 0 0",
                maxWidth: 560,
              }}
            >
              {copy.hook}
            </p>
          )}

          <div
            style={{
              display: "flex",
              gap: 26,
              marginTop: 26,
              paddingTop: 14,
              borderTop: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            {coverMeta.map((item) => (
              <div key={item.label}>
                <p style={{ ...labelStyle, color: "rgba(255,255,255,0.5)", margin: 0 }}>
                  {item.label}
                </p>
                <p style={{ fontFamily: HEAD, fontSize: 13, fontWeight: 700, color: "#ffffff", margin: "4px 0 0" }}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Band>

      {/* Pitch */}
      <Band pad="28px 52px 0">
        <div data-pdf-block style={{ borderLeft: `4px solid ${ACCENT}`, paddingLeft: 16 }}>
          <Kicker>{t("pdf_pitch")}</Kicker>
          <p
            style={{
              fontFamily: HEAD,
              fontSize: 16,
              lineHeight: 1.5,
              fontWeight: 500,
              margin: "8px 0 0",
            }}
          >
            {copy.pitch || session.idea_description || ""}
          </p>
        </div>
      </Band>

      {/* Numbers */}
      <Band tone="surface" pad="18px 52px">
        <div data-pdf-block style={{ display: "flex", marginTop: 10 }}>
          {stats.map((stat, index) => (
            <Stat key={stat.label} {...stat} first={index === 0} />
          ))}
        </div>
      </Band>

      {/* Why it sells */}
      {why.length > 0 && (
        <Band pad="0 52px">
          <SectionTitle num={num()} title={t("pdf_why")} />
          <div data-pdf-block style={{ display: "flex", gap: 12, marginTop: 14 }}>
            {why.map((item, index) => (
              <Card
                key={index}
                index={String(index + 1).padStart(2, "0")}
                title={item.title}
                text={item.text}
              />
            ))}
          </div>
        </Band>
      )}

      {/* How we sell it */}
      {(copy.play?.intro || playSteps.length > 0) && (
        <Band pad="0 52px">
          <SectionTitle num={num()} title={t("pdf_play")} />
          <Para>{copy.play?.intro}</Para>
          {playSteps.map((step, index) => (
            <StepRow key={index} index={index + 1} title={step.title} text={step.text} />
          ))}
        </Band>
      )}

      {/* Pitfalls */}
      {pitfalls.length > 0 && (
        <Band tone="ink" pad="22px 52px 26px" style={{ marginTop: 34 }}>
          <SectionTitle num={num()} title={t("pdf_pitfalls")} light style={{ marginTop: 0 }} />
          {pitfalls.map((item, index) => (
            <div
              key={index}
              data-pdf-block
              style={{
                display: "flex",
                gap: 14,
                padding: "12px 0",
                borderBottom:
                  index < pitfalls.length - 1 ? "1px solid rgba(255,255,255,0.14)" : "none",
              }}
            >
              <span
                style={{ fontFamily: MONO, fontSize: 11, fontWeight: 700, color: ACCENT, paddingTop: 2 }}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <div style={{ flex: 1 }}>
                <p style={{ fontFamily: HEAD, fontSize: 12.5, fontWeight: 700, color: "#ffffff", margin: 0 }}>
                  {item.title}
                </p>
                <p
                  style={{
                    fontSize: 11,
                    lineHeight: 1.62,
                    color: "rgba(255,255,255,0.72)",
                    margin: "4px 0 0",
                  }}
                >
                  {item.text}
                </p>
              </div>
            </div>
          ))}
        </Band>
      )}

      {/* What we must solve */}
      {mustSolve.length > 0 && (
        <Band pad="0 52px">
          <SectionTitle num={num()} title={t("pdf_must_solve")} />
          {mustSolve.map((item, index) => (
            <CheckRow key={index} last={index === mustSolve.length - 1}>
              {item}
            </CheckRow>
          ))}
        </Band>
      )}

      {/* Competition */}
      {(copy.competition?.summary || players.length > 0 || copy.competition?.edge) && (
        <Band pad="0 52px">
          <SectionTitle num={num()} title={t("pdf_competition")} />
          <Para>{copy.competition?.summary}</Para>
          {players.length > 0 && (
            <>
              <SubLabel>{t("pdf_players")}</SubLabel>
              <div style={{ marginTop: 4 }}>
                {players.map((player, index) => (
                  <PlayerRow
                    key={index}
                    name={player.name}
                    note={player.note}
                    last={index === players.length - 1}
                  />
                ))}
              </div>
            </>
          )}
          {copy.competition?.edge && (
            <div data-pdf-block style={{ background: ACCENT, padding: "14px 16px", marginTop: 16 }}>
              <Kicker color="rgba(0,0,0,0.55)">{t("pdf_edge")}</Kicker>
              <p style={{ fontFamily: HEAD, fontSize: 13, lineHeight: 1.5, fontWeight: 500, margin: "6px 0 0" }}>
                {copy.competition.edge}
              </p>
            </div>
          )}
        </Band>
      )}

      {/* Verdict */}
      {copy.bottom_line && (
        <Band tone="accent" pad="24px 52px 26px" style={{ marginTop: 34 }}>
          <div data-pdf-block>
            <Kicker color="rgba(0,0,0,0.55)">{t("pdf_verdict")}</Kicker>
            <p
              style={{
                fontFamily: HEAD,
                fontSize: 17,
                lineHeight: 1.42,
                fontWeight: 500,
                margin: "10px 0 0",
              }}
            >
              {copy.bottom_line}
            </p>
          </div>
        </Band>
      )}

      {/* Roadmap */}
      {steps.length > 0 && (
        <Band pad="0 52px">
          <SectionTitle num={num()} title={t("pdf_roadmap")} />
          {steps.map((step, index) => (
            <div
              key={index}
              data-pdf-block
              style={{ display: "flex", gap: 12, padding: "9px 0", borderBottom: `1px solid ${LINE}` }}
            >
              <span
                style={{
                  width: 18,
                  flexShrink: 0,
                  paddingTop: 2,
                  fontFamily: MONO,
                  fontSize: 10,
                  fontWeight: 700,
                  color: step.done ? "#16a34a" : MUTED,
                }}
              >
                {step.done ? "✓" : String(index + 1).padStart(2, "0")}
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <span style={{ fontFamily: HEAD, fontSize: 12, fontWeight: 700 }}>{step.title}</span>
                  {(step.timeframe || step.cost) && (
                    <span style={{ ...labelStyle, flexShrink: 0 }}>
                      {[step.timeframe, step.cost].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </div>
                {step.description && (
                  <p style={{ fontSize: 10.5, lineHeight: 1.55, color: MUTED, margin: "3px 0 0" }}>
                    {step.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </Band>
      )}

      {/* Technical note and footer */}
      <Band pad="0 52px 44px">
        {copy.tech_note && (
          <div data-pdf-block style={{ marginTop: 28, paddingTop: 12, borderTop: `1px solid ${LINE}` }}>
            <Kicker>{t("pdf_tech_note")}</Kicker>
            <p style={{ fontSize: 10.5, lineHeight: 1.6, color: MUTED, margin: "4px 0 0" }}>
              {copy.tech_note}
            </p>
          </div>
        )}
        <div
          data-pdf-block
          style={{
            marginTop: 22,
            display: "flex",
            justifyContent: "space-between",
            gap: 16,
            ...labelStyle,
          }}
        >
          <span>BRAINSTORE</span>
          <span>{session.idea_title}</span>
        </div>
      </Band>
    </div>
  );
}