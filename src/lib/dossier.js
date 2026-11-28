import { base44 } from "@/api/base44Client";
import { constitutionBlock, languageName } from "@/lib/ai";

const fact = (label, value) => (value ? `- ${label}: ${value}` : null);

const buildFacts = (session) =>
  [
    `- name: ${session.idea_title}`,
    fact("business type", session.business_type),
    fact("what it does", session.idea_description),
    fact("audience", session.target_audience),
    fact("ideal buyer", session.ideal_buyer),
    fact("price", session.price_level),
    fact("monetization", session.monetization),
    fact("competition", session.competition),
    fact("market gap", session.market_gap),
    fact("best sales channel", session.best_sales_channel),
    fact("launch cost", session.cost_estimate != null ? `${session.cost_estimate} CZK` : null),
    fact("year 1 profit", session.profit_potential != null ? `${session.profit_potential} CZK` : null),
    fact("first sale", session.time_to_first_sale),
    fact("difficulty", session.difficulty),
    fact("board score", Number(session.scores?.total) > 0 ? `${session.scores.total}/10` : null),
    fact("board verdict", session.verdict_reason || session.verdict),
    fact(
      "roadmap",
      (session.roadmap || []).length > 0
        ? `\n${session.roadmap
            .map((step) => `  - ${step.title}${step.timeframe ? ` (${step.timeframe})` : ""}`)
            .join("\n")}`
        : null
    ),
    fact(
      "marketing angles",
      (session.marketing_data?.usps || []).length > 0
        ? session.marketing_data.usps.join("; ")
        : null
    ),
  ]
    .filter(Boolean)
    .join("\n");

export const generateDossier = async ({ session, language }) => {
  const result = await base44.integrations.Core.InvokeLLM({
    prompt: `Write a short investment and sales dossier for one product idea. Write every word in ${languageName(language)}.

WHO IS TALKING
A senior sales director. Fifteen years of closing deals, has launched products in this market, no patience for corporate language. He writes the way he talks: short sentences, concrete numbers, one point per sentence. Cool, confident, a little blunt. He says what he would do, not what could be done.

THE IDEA
${buildFacts(session)}
${constitutionBlock(session.board_master)}
THE READER
An investor deciding in ten minutes whether to back a project like this or walk away. They want to know what is hard, why others have not done it, and what has to be true for it to pay. They do not want a pitch that hides the weak spot.

WHAT THE READER CARES ABOUT, IN THIS ORDER
1. The single hardest thing in the whole project. If we get over it, this is probably a project for us. If not, it is not.
2. Can this be sold, and how exactly do we sell it.
3. Why people pay for it.
4. Where it breaks and what could kill it.
5. What we must solve so it actually makes money.
6. Who is already there and what our angle is.
7. Under which conditions an investor goes in and under which they walk away.

RULES
- Sell the product, never describe it. Do not repeat the input as a list.
- Every claim must follow from the data above. When a number is missing, say what has to be measured instead of inventing one.
- No em dashes, no exclamation marks, no rhetorical questions, no stacked adjectives.
- Banned words: revolutionary, innovative, game changer, groundbreaking, cutting edge, seamless, robust, key factor, nowadays, in today's world, it is important to note, not only but also.
- Do not sound like an AI: no summary sentence closing every paragraph, no hedging, no "in conclusion".
- Concrete beats clever. Name the channel, the buyer's job, the price point, the trigger that makes someone pay today.
- Voice sample, aim for exactly this tone: "Heads of schools lose hundreds of hours a year on paperwork. We sell them those hours back." Never this: "Our innovative solution efficiently optimizes administrative processes."
- No sentence longer than 18 words. If a sentence needs a comma twice, split it.
- A reason is a mechanism, not an adjective: say who already pays for the problem and how much.
- Keep it tight. The whole dossier is read in three minutes.

OUTPUT (JSON)
- facts: { price (the recommended price from the data, rewritten in ${languageName(language)}, short, same meaning, e.g. "149 Kč měsíčně"), first_sale (time to first sale from the data, rewritten in ${languageName(language)}, short) }. Never leave English words in them unless the language is English.
- challenge: the hardest thing about this specific project, not a generic risk. { title (3-7 words naming it), hard (2-3 sentences: what exactly is hard and what it costs when it goes wrong), why_not_everyone (2-3 sentences: why most people who see this idea never get past it: money, skill, access, trust or time), how (2-3 sentences: concretely how we get over it, first step included), proof (1 sentence: the measurable result that shows we got over it, with a number and a deadline) }.
- decision: { go (exactly 3 short conditions that must hold for an investor to go in, each with a number or a deadline), stop (exactly 2 or 3 short signals that mean walk away) }.
- hook: one line, max 12 words, the reason to read on.
- pitch: 2-3 sentences. What it is, who pays, why now.
- why: exactly 3 items { title (2-4 words), text (1-2 sentences) } on why people pay.
- play: { intro (1-2 sentences on the sales motion), steps: exactly 3 items { title (3-5 words), text (2 sentences: the exact channel, the sentence we open with, and the ask) } }.
- pitfalls: exactly 3 items { title (2-4 words), text (1-2 sentences: the single thing that goes wrong and its consequence) }.
- must_solve: 3 to 4 items, one sentence each, written as a task with a number or a date in it.
- competition: { summary (2-3 sentences on how crowded it is and why), players (2-3 items { name, note (1 sentence on the weakness we use) }), edge (1-2 sentences on our angle) }. Use real competitors. If unsure a brand exists, describe the type of competitor instead of inventing a name.
- bottom_line: 2 sentences. Would he take this to market, and under what one condition.
- tech_note: one sentence on how it gets built, only what matters for cost, speed or risk. No stack shopping list.`,
    response_json_schema: {
      type: "object",
      properties: {
        facts: {
          type: "object",
          properties: { price: { type: "string" }, first_sale: { type: "string" } },
        },
        challenge: {
          type: "object",
          properties: {
            title: { type: "string" },
            hard: { type: "string" },
            why_not_everyone: { type: "string" },
            how: { type: "string" },
            proof: { type: "string" },
          },
        },
        decision: {
          type: "object",
          properties: {
            go: { type: "array", items: { type: "string" } },
            stop: { type: "array", items: { type: "string" } },
          },
        },
        hook: { type: "string" },
        pitch: { type: "string" },
        why: {
          type: "array",
          items: {
            type: "object",
            properties: { title: { type: "string" }, text: { type: "string" } },
          },
        },
        play: {
          type: "object",
          properties: {
            intro: { type: "string" },
            steps: {
              type: "array",
              items: {
                type: "object",
                properties: { title: { type: "string" }, text: { type: "string" } },
              },
            },
          },
        },
        pitfalls: {
          type: "array",
          items: {
            type: "object",
            properties: { title: { type: "string" }, text: { type: "string" } },
          },
        },
        must_solve: { type: "array", items: { type: "string" } },
        competition: {
          type: "object",
          properties: {
            summary: { type: "string" },
            players: {
              type: "array",
              items: {
                type: "object",
                properties: { name: { type: "string" }, note: { type: "string" } },
              },
            },
            edge: { type: "string" },
          },
        },
        bottom_line: { type: "string" },
        tech_note: { type: "string" },
      },
    },
  });

  return {
    facts: { price: result.facts?.price || "", first_sale: result.facts?.first_sale || "" },
    challenge: {
      title: result.challenge?.title || "",
      hard: result.challenge?.hard || "",
      why_not_everyone: result.challenge?.why_not_everyone || "",
      how: result.challenge?.how || "",
      proof: result.challenge?.proof || "",
    },
    decision: { go: result.decision?.go || [], stop: result.decision?.stop || [] },
    hook: result.hook || "",
    pitch: result.pitch || "",
    why: result.why || [],
    play: { intro: result.play?.intro || "", steps: result.play?.steps || [] },
    pitfalls: result.pitfalls || [],
    must_solve: result.must_solve || [],
    competition: {
      summary: result.competition?.summary || "",
      players: result.competition?.players || [],
      edge: result.competition?.edge || "",
    },
    bottom_line: result.bottom_line || "",
    tech_note: result.tech_note || "",
  };
};