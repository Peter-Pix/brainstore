import { base44 } from "@/api/base44Client";
import { languageName } from "@/lib/ai";

const dossierLine = (session) =>
  [
    `name: ${session.idea_title}`,
    `what it does: ${session.idea_description || "-"}`,
    `audience: ${session.target_audience || "-"}`,
    `ideal buyer: ${session.ideal_buyer || "-"}`,
    `price: ${session.price_level || "-"}`,
    `monetization: ${session.monetization || "-"}`,
    `competition: ${session.competition || "-"}`,
    `market gap: ${session.market_gap || "-"}`,
    `launch cost: ${session.cost_estimate ?? "-"} CZK`,
    `year 1 profit: ${session.profit_potential ?? "-"} CZK`,
    `first sale: ${session.time_to_first_sale || "-"}`,
    `difficulty: ${session.difficulty || "-"}`,
    `board score: ${Number(session.scores?.total) > 0 ? `${session.scores.total}/10` : "not scored"}`,
  ].join(" | ");

export const askInvestor = async ({ sessions, language }) => {
  const list = sessions.slice(0, 40);
  const dossier = list.map((session, index) => `#${index + 1} ${dossierLine(session)}`).join("\n");

  const result = await base44.integrations.Core.InvokeLLM({
    prompt: `You are a seasoned early-stage investor with fifteen years in software and digital products. You are reviewing a selection of the founder's projects and you must rank them by investment potential.

SELECTION (${list.length} projects)
${dossier}

RULES
- Judge only from the data above. Where something is missing or looks like a guess, say so and rank it lower instead of filling the gap.
- Be honest and specific, not polite. No hype, no flattery.
- Pick the best, the second best and the third best project by potential (fewer only if the selection is smaller). Rank 1 is the one you would put money into.
- why: 2-3 sentences that name the concrete numbers or market facts behind the ranking.
- risk: one sentence on the single thing most likely to kill it.
- action: one sentence on what has to be proven before you invest.
- intro: two sentences on what decided the ranking in this set.
- conclusion: two sentences on the project you would fund and what would change your mind.
- Write everything in ${languageName(language)}.

Return JSON { intro, picks, conclusion }, where picks is an array of { ref, rank, why, risk, action } and ref is the number of the project in the archive above.`,
    response_json_schema: {
      type: "object",
      properties: {
        intro: { type: "string" },
        picks: {
          type: "array",
          items: {
            type: "object",
            properties: {
              ref: { type: "number" },
              rank: { type: "number" },
              why: { type: "string" },
              risk: { type: "string" },
              action: { type: "string" },
            },
          },
        },
        conclusion: { type: "string" },
      },
    },
  });

  const picks = (result.picks || [])
    .map((pick) => ({ ...pick, session: list[Number(pick.ref) - 1] }))
    .filter((pick) => pick.session)
    .sort((a, b) => (Number(a.rank) || 0) - (Number(b.rank) || 0))
    .slice(0, 3);

  return { intro: result.intro || "", conclusion: result.conclusion || "", picks };
};