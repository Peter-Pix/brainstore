import { verdictLabel } from "@/lib/research";

export const moneyLine = (value, language) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  const formatted = new Intl.NumberFormat(language === "en" ? "en-GB" : "cs-CZ").format(Math.round(num));
  return language === "en" ? `${formatted} CZK` : `${formatted} Kč`;
};

export const archiveFileBase = () => `brainstore-projekty-${new Date().toISOString().slice(0, 10)}`;

export const downloadText = (fileName, content) => {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
};

const projectBlock = (session, index, t, language) => {
  const lines = [`## ${index + 1}. ${session.idea_title}`];

  const meta = [
    session.business_type,
    session.difficulty ? t(`dash_difficulty_${session.difficulty}`) : null,
    Number(session.scores?.total) > 0 ? `${session.scores.total}/10` : null,
  ].filter(Boolean);
  if (meta.length) lines.push(`*${meta.join(" · ")}*`);

  const rows = [
    [t("field_desc"), session.idea_description],
    [t("field_audience"), session.target_audience],
    [t("res_buyer"), session.ideal_buyer],
    [t("res_price"), session.price_level],
    [t("field_monetization"), session.monetization],
    [t("res_competition"), session.competition],
    [t("res_gap"), session.market_gap],
    [t("res_time"), session.time_to_first_sale],
    [t("archive_cost"), moneyLine(session.cost_estimate, language)],
    [t("archive_profit"), moneyLine(session.profit_potential, language)],
    [t("res_verdict"), [verdictLabel(t, session.verdict), session.verdict_reason].filter(Boolean).join(": ")],
  ];
  rows.forEach(([label, value]) => {
    if (!value) return;
    lines.push("");
    lines.push(`**${label}:** ${value}`);
  });

  const score = session.scores || {};
  if (score.total || score.summary) {
    lines.push("");
    lines.push(
      `**${t("score_title")}:** ${score.total ? `${score.total}/10` : ""}${score.summary ? ` — ${score.summary}` : ""}`
    );
  }

  const marketing = session.marketing_data || {};
  const sections = [
    [t("usps_title"), marketing.usps],
    [t("tactics_title"), marketing.tactics],
    [t("channels_title"), marketing.channels],
    [t("viral_title"), marketing.viral_ideas],
  ].filter(([, items]) => (items || []).length > 0);

  if (sections.length) {
    lines.push("");
    lines.push(`### ${t("project_tab_marketing")}`);
    sections.forEach(([title, items]) => {
      lines.push("");
      lines.push(`**${title}**`);
      items.forEach((item) => lines.push(`- ${item}`));
    });
  }

  const steps = session.roadmap || [];
  if (steps.length) {
    lines.push("");
    lines.push(`### ${t("roadmap_title")}`);
    steps.forEach((step) => {
      const bits = [step.timeframe, step.cost].filter(Boolean).join(", ");
      lines.push(`- [${step.done ? "x" : " "}] ${step.title}${bits ? ` (${bits})` : ""}`);
      (step.tasks || []).forEach((task) => lines.push(`  - [${task.done ? "x" : " "}] ${task.title}`));
    });
  }

  if (session.final_prompt) {
    lines.push("");
    lines.push(`### ${t("roadmap_prompt_title")}`);
    lines.push("");
    lines.push(session.final_prompt);
  }

  return lines.join("\n");
};

export const buildArchiveMarkdown = ({ sessions, t, language }) => {
  const head = [
    `# ${t("archive_title")} — ${new Date().toISOString().slice(0, 10)}`,
    "",
    `${sessions.length} ${t("pdf_projects")}`,
  ].join("\n");

  const blocks = sessions.map((session, index) => projectBlock(session, index, t, language));
  return `${head}\n\n${blocks.join("\n\n---\n\n")}\n`;
};