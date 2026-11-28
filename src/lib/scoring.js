import { base44 } from "@/api/base44Client";
import { languageName } from "@/lib/ai";

export const SCORE_CRITERIA = [
  { key: "demand", labelKey: "score_demand" },
  { key: "differentiation", labelKey: "score_differentiation" },
  { key: "feasibility", labelKey: "score_feasibility" },
  { key: "economics", labelKey: "score_economics" },
  { key: "speed", labelKey: "score_speed" },
];

const LOCALES = { cs: "cs-CZ", pl: "pl-PL", en: "en-GB" };

export const formatScore = (value, language = "cs") =>
  new Intl.NumberFormat(LOCALES[language] || "cs-CZ", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);

export const totalScore = (scores) => {
  if (!scores) return null;
  const values = SCORE_CRITERIA.map((criterion) => Number(scores[criterion.key])).filter(
    (value) => value >= 1 && value <= 10
  );
  if (!values.length) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
};

const clampScore = (value) => Math.min(10, Math.max(1, Math.round(Number(value) || 1)));

const archiveLine = (session) => {
  const total = Number(session.scores?.total);
  return [
    `- ${session.idea_title}`,
    `difficulty: ${session.difficulty || "unknown"}`,
    `launch cost: ${session.cost_estimate ?? "unknown"} CZK`,
    `year 1 profit: ${session.profit_potential ?? "unknown"} CZK`,
    `first sale: ${session.time_to_first_sale || "unknown"}`,
    `score: ${total > 0 ? `${total}/10` : "not scored yet"}`,
  ].join(" | ");
};

export const buildArchiveContext = (sessions, currentId) => {
  const others = sessions.filter((session) => session.id !== currentId);
  const scoredCount = others.filter((session) => Number(session.scores?.total) > 0).length;
  return {
    count: others.length,
    scoredCount,
    text: others.slice(0, 40).map(archiveLine).join("\n"),
  };
};

export const scoreProject = async ({ session, archive, language }) => {
  const calibration =
    archive.scoredCount > 0
      ? `The archive already contains ${archive.scoredCount} scored projects. Your numbers must be comparable with theirs: a project clearly stronger than every archived one on a criterion may reach 9 or 10, an average one belongs around 5-6, a weak one gets 2-3. Never give 10 unless it beats every archived project on that criterion. Keep the whole scale in use instead of handing out high marks.`
      : `No archived project is scored yet, so use absolute anchors: 1-2 clearly weak or unproven, 3-4 below average, 5-6 solid and viable, 7-8 strong, 9-10 rare and exceptional.`;

  const result = await base44.integrations.Core.InvokeLLM({
    prompt: `You are a strict venture analyst. Score one digital product project on five criteria from 1 to 10, integers only. Write the summary in ${languageName(language)}.

PROJECT
Name: ${session.idea_title}
What it does: ${session.idea_description || "-"}
Target audience: ${session.target_audience || "-"}
Ideal buyer: ${session.ideal_buyer || "-"}
Price level: ${session.price_level || "-"}
Monetization: ${session.monetization || "-"}
Competition: ${session.competition || "-"}
Market gap: ${session.market_gap || "-"}
Launch cost: ${session.cost_estimate ?? "unknown"} CZK
Year 1 profit potential: ${session.profit_potential ?? "unknown"} CZK
Time to first sale: ${session.time_to_first_sale || "unknown"}
Difficulty: ${session.difficulty || "unknown"}
Best sales channel: ${session.best_sales_channel || "-"}
${session.board_master ? `\nPROJECT CONSTITUTION (binding decisions of the board):\n${session.board_master}\n` : ""}
OTHER PROJECTS IN THE FOUNDER'S ARCHIVE (calibration set):
${archive.text || "none"}

CALIBRATION
${calibration}

CRITERIA
- demand: how many people clearly need this and already pay for something similar.
- differentiation: how defensible the position is against the named competition.
- feasibility: how realistically one person can build and launch it for the stated cost.
- economics: profit potential against the launch cost and the price level.
- speed: how fast the first paying customer is realistically reachable.

RULES
- Base every score on the evidence above. Thin evidence means a lower score, never the benefit of the doubt.
- Do not reward ambition, nice wording or the founder's enthusiasm.
- Differentiate between the criteria. Giving the same number to all five is a failed evaluation.
- summary: two sentences in ${languageName(language)}: what drives the result and which criterion is the weakest.

Return JSON { demand, differentiation, feasibility, economics, speed, summary }.`,
    response_json_schema: {
      type: "object",
      properties: {
        demand: { type: "number" },
        differentiation: { type: "number" },
        feasibility: { type: "number" },
        economics: { type: "number" },
        speed: { type: "number" },
        summary: { type: "string" },
      },
    },
  });

  const values = {
    demand: clampScore(result.demand),
    differentiation: clampScore(result.differentiation),
    feasibility: clampScore(result.feasibility),
    economics: clampScore(result.economics),
    speed: clampScore(result.speed),
    summary: result.summary || "",
    basis: archive.scoredCount > 0 ? "archive" : "absolute",
    compared_with: archive.scoredCount,
  };

  return { ...values, total: totalScore(values) };
};

const RESCORE_BATCH = 6;

// Re-scores every given project in one go and stores the result on each record.
export const rescoreAll = async ({ sessions, language, onProgress }) => {
  if (!sessions.length) return [];

  const scoredCount = sessions.filter((session) => Number(session.scores?.total) > 0).length;
  const calibration =
    scoredCount > 0
      ? `The selection already contains ${scoredCount} scored projects. Your numbers must be comparable with theirs: a project clearly stronger than the others may reach 9 or 10, an average one belongs around 5-6, a weak one gets 2-3. Never give 10 unless it beats the others on that criterion. Keep the whole scale in use.`
      : `Use absolute anchors: 1-2 clearly weak or unproven, 3-4 below average, 5-6 solid and viable, 7-8 strong, 9-10 rare and exceptional.`;

  const batches = [];
  for (let i = 0; i < sessions.length; i += RESCORE_BATCH) {
    batches.push(sessions.slice(i, i + RESCORE_BATCH));
  }

  const updated = [];

  for (const batch of batches) {
    const list = batch
      .map(
        (session, index) =>
          `#${index + 1} name: ${session.idea_title} | what it does: ${session.idea_description || "-"} | audience: ${session.target_audience || "-"} | ideal buyer: ${session.ideal_buyer || "-"} | price: ${session.price_level || "-"} | monetization: ${session.monetization || "-"} | competition: ${session.competition || "-"} | market gap: ${session.market_gap || "-"} | launch cost: ${session.cost_estimate ?? "unknown"} CZK | year 1 profit: ${session.profit_potential ?? "unknown"} CZK | first sale: ${session.time_to_first_sale || "unknown"} | difficulty: ${session.difficulty || "unknown"}`
      )
      .join("\n");

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a strict venture analyst. Score every project below on five criteria from 1 to 10, integers only. Write every summary in ${languageName(language)}.

PROJECTS
${list}

CALIBRATION
${calibration}

CRITERIA
- demand: how many people clearly need this and already pay for something similar.
- differentiation: how defensible the position is against the named competition.
- feasibility: how realistically one person can build and launch it for the stated cost.
- economics: profit potential against the launch cost and the price level.
- speed: how fast the first paying customer is realistically reachable.

RULES
- Base every score on the evidence above. Thin evidence means a lower score, never the benefit of the doubt.
- Differentiate between the criteria. Giving the same number to all five is a failed evaluation.
- summary: two sentences on what drives the result and which criterion is the weakest.

Return JSON { scores: [ { ref, demand, differentiation, feasibility, economics, speed, summary } ] } with one entry per project, ref being its number above.`,
      response_json_schema: {
        type: "object",
        properties: {
          scores: {
            type: "array",
            items: {
              type: "object",
              properties: {
                ref: { type: "number" },
                demand: { type: "number" },
                differentiation: { type: "number" },
                feasibility: { type: "number" },
                economics: { type: "number" },
                speed: { type: "number" },
                summary: { type: "string" },
              },
            },
          },
        },
      },
    });

    const rows = result.scores || [];
    const patch = [];

    batch.forEach((session, index) => {
      const row = rows.find((item) => Number(item.ref) === index + 1) || rows[index];
      if (!row) return;
      const values = {
        demand: clampScore(row.demand),
        differentiation: clampScore(row.differentiation),
        feasibility: clampScore(row.feasibility),
        economics: clampScore(row.economics),
        speed: clampScore(row.speed),
        summary: row.summary || "",
        basis: scoredCount > 0 ? "archive" : "absolute",
        compared_with: scoredCount,
      };
      patch.push({ id: session.id, scores: { ...values, total: totalScore(values) } });
    });

    if (patch.length) {
      await base44.entities.IdeaSession.bulkUpdate(patch);
      updated.push(...patch);
      if (onProgress) onProgress(updated.length, sessions.length);
    }
  }

  return updated;
};