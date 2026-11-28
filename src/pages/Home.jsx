import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Textarea } from "@/components/ui/textarea";
import { Lightbulb, Sparkles, Loader2, Zap, TrendingUp, Target, X, ShoppingBag, MapPinned } from "lucide-react";
import { toast } from "sonner";
import { getT } from "@/lib/translations";
import { loadSettings } from "@/lib/SettingsContext";
import IdeaCard from "@/components/ideas/IdeaCard";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatsOverview from "@/components/dashboard/StatsOverview";
import TemplateBar from "@/components/templates/TemplateBar";
import SalesStep from "@/components/sales/SalesStep";
import RoadmapStep from "@/components/roadmap/RoadmapStep";

export default function Home() {
  const settings = loadSettings();
  const t = getT(settings.language);
  const [step, setStep] = useState("start");
  const [userInput, setUserInput] = useState("");
  const [templateAudience, setTemplateAudience] = useState("");
  const [ideas, setIdeas] = useState([]);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [marketingData, setMarketingData] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateIdeas = async () => {
    setLoading(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an investor and product strategist. You only pick ideas with real commercial potential.

User context: "${userInput || 'General AI tools for business'}"
${templateAudience ? `Preferred target audience: ${templateAudience}. Every idea must be aimed at this audience.` : ''}

YOUR TASK:
1. Research the market: which competing products already exist, how strong they are and what they charge.
2. Generate ${settings.ideaCount} business or product projects that genuinely help people and have a clear path to profit.
3. Vary the business models instead of repeating one. Use whatever fits the user context, for example: a digital product or AI tool, a physical product sold online (3D prints, handmade goods, niche hardware), an affiliate content site, a course or training, a productized service, a subscription, a marketplace, a local business.
4. Reject ideas that only look great but nobody would pay for, or where the market is already saturated. Fewer strong ideas are better than ${settings.ideaCount} average ones.
5. Always look at real competitors and similar products, and take inspiration from the US market, which is months to years ahead. Work with verified data, not guesses.

For every project fill in:
- title: name of the product, service or site
- business_type: one short label of the model in the response language, e.g. "AI nástroj", "3D tisk", "affiliate web", "kurz", "služba", "předplatné", "marketplace"
- description: 2-3 sentences on what it does and which pain it solves
- target_audience: the single best target audience, specific (not "companies", but e.g. "dentists in small private practices")
- monetization: exactly how the tool makes money
- why_it_works: why it works right now
- competition: who is already on the market (concrete products or solution types) and how strong they are
- market_gap: what competitors miss or do badly, where the opening is
- price_level: realistic price level, e.g. "49 USD/month per user" or a range with reasoning
- ideal_buyer: who actually buys and who decides about the purchase
- time_to_first_sale: how fast one can realistically go from zero to the first sale, e.g. "2-4 weeks"
- best_sales_channel: the single best way to sell this (channel and approach), based on what already works on the US market
- cost_estimate: realistic one-time cost to launch from zero, in CZK, as a plain number only (development, tools, first marketing)
- profit_potential: realistic profit in the first year, in CZK, as a plain number only
- difficulty: how demanding the build and launch is: "low", "medium" or "high"
- verdict: "high", "medium" or "low" based on the chance of profit
- verdict_reason: one sentence explaining the verdict

Respond in this language: ${settings.language === 'cs' ? 'Czech' : settings.language === 'pl' ? 'Polish' : 'English'}.
Be critical, concrete and sober. No generic phrases, no hype.`,
        add_context_from_internet: true,
        model: "gemini_3_flash",
        response_json_schema: {
          type: "object",
          properties: {
            ideas: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  business_type: { type: "string" },
                  description: { type: "string" },
                  target_audience: { type: "string" },
                  monetization: { type: "string" },
                  why_it_works: { type: "string" },
                  competition: { type: "string" },
                  market_gap: { type: "string" },
                  price_level: { type: "string" },
                  ideal_buyer: { type: "string" },
                  time_to_first_sale: { type: "string" },
                  best_sales_channel: { type: "string" },
                  cost_estimate: { type: "number" },
                  profit_potential: { type: "number" },
                  difficulty: { type: "string", enum: ["low", "medium", "high"] },
                  verdict: { type: "string", enum: ["high", "medium", "low"] },
                  verdict_reason: { type: "string" }
                }
              }
            }
          }
        }
      });
      setIdeas(result.ideas || []);
      setStep("ideas");
    } catch (error) {
      toast.error(t("error_generic"));
    }
    setLoading(false);
  };

  // One action: build the marketing strategy, save the project and continue straight to the copy.
  const startProject = async (idea) => {
    setSelectedIdea(idea);
    setLoading(true);
    setStep("loading");
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a marketing expert. Create a complete marketing strategy for this AI tool:

Name: ${idea.title}
Description: ${idea.description}
Target audience: ${idea.target_audience}
Ideal buyer: ${idea.ideal_buyer || idea.target_audience}
Price level: ${idea.price_level || 'not specified'}
Market gap: ${idea.market_gap || 'not specified'}

Respond in this language: ${settings.language === 'cs' ? 'Czech' : settings.language === 'pl' ? 'Polish' : 'English'}.

Create:
1. ${settings.tacticsCount} specific marketing tactics
2. ${settings.uspCount} main selling points (USPs)
3. ${settings.viralCount} viral content ideas
4. ${settings.channelsCount} recommended channels

Respond JSON:
{
  "marketing_tactics": ["taktika 1", ...],
  "usps": ["USP 1", "USP 2", "USP 3"],
  "viral_ideas": ["nápad 1", ...],
  "channels": ["kanál 1", ...]
}`,
        response_json_schema: {
          type: "object",
          properties: {
            marketing_tactics: { type: "array", items: { type: "string" } },
            usps: { type: "array", items: { type: "string" } },
            viral_ideas: { type: "array", items: { type: "string" } },
            channels: { type: "array", items: { type: "string" } }
          }
        }
      });
      setMarketingData(result);

      const created = await base44.entities.IdeaSession.create({
        idea_title: idea.title,
        business_type: idea.business_type || "",
        idea_description: idea.description,
        target_audience: idea.target_audience,
        monetization: idea.monetization,
        competition: idea.competition,
        market_gap: idea.market_gap,
        price_level: idea.price_level,
        ideal_buyer: idea.ideal_buyer,
        time_to_first_sale: idea.time_to_first_sale,
        cost_estimate: idea.cost_estimate,
        profit_potential: idea.profit_potential,
        best_sales_channel: idea.best_sales_channel,
        difficulty: idea.difficulty,
        verdict: idea.verdict,
        verdict_reason: idea.verdict_reason,
        marketing_data: {
          tactics: result.marketing_tactics || [],
          usps: result.usps || [],
          viral_ideas: result.viral_ideas || [],
          channels: result.channels || [],
        },
        status: "marketing",
      });
      setSessionId(created.id);
      setStep("sales");
    } catch (error) {
      toast.error(t("error_generic"));
      setStep("ideas");
    }
    setLoading(false);
  };

  const resetApp = () => {
    setStep("start");
    setUserInput("");
    setIdeas([]);
    setSelectedIdea(null);
    setMarketingData(null);
    setSessionId(null);
  };

  const colors = ["bg-yellow-400", "bg-pink-400", "bg-blue-400", "bg-green-400"];

  const stepVariants = {
    initial: { opacity: 0, x: 60, scale: 0.97 },
    animate: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
    exit: { opacity: 0, x: -60, scale: 0.97, transition: { duration: 0.25 } }
  };

  const navSteps = [
    { id: "start", label: t("nav_step_idea"), icon: Lightbulb },
    { id: "ideas", label: t("nav_step_pick"), icon: Sparkles },
    { id: "sales", label: t("nav_step_sales"), icon: ShoppingBag },
    { id: "roadmap", label: t("nav_step_roadmap"), icon: MapPinned },
  ];
  const stepIndex = { start: 0, ideas: 1, loading: 1, sales: 2, roadmap: 3 };
  const currentStepIndex = stepIndex[step] ?? 0;

  return (
    <PageShell maxWidth="max-w-6xl">
      <div>
        {/* Step progress */}
        <div className="mb-5 sm:mb-8 flex items-center gap-0 overflow-x-auto pb-1">
          {navSteps.map((s, i) => {
            const Icon = s.icon;
            const isActive = i === currentStepIndex;
            const isDone = i < currentStepIndex;
            return (
              <React.Fragment key={s.id}>
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-2 sm:px-4 sm:py-2 border-[3px] sm:border-4 border-black font-black text-xs sm:text-sm uppercase whitespace-nowrap select-none
                    ${isActive ? "bg-yellow-400 text-black" : isDone ? "bg-green-400 text-black" : "bg-white text-black/60"}`}
                  style={isActive ? { boxShadow: "3px 3px 0px 0px rgba(0,0,0,1)" } : {}}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="hidden sm:inline">{s.label}</span>
                  <span className="sm:hidden">{i + 1}</span>
                </div>
                {i < navSteps.length - 1 && (
                  <div className={`h-0 w-3 sm:w-8 border-t-4 border-black flex-shrink-0 ${isDone ? "border-green-400" : ""}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <PageHeader icon={Lightbulb} title={t("app_title")} subtitle={t("app_subtitle")} />

        <AnimatePresence mode="wait">
          {step === "start" && (
            <motion.div key="start" variants={stepVariants} initial="initial" animate="animate" exit="exit" className="space-y-4 sm:space-y-6">
              <StatsOverview t={t} />

              <div className="hidden sm:grid sm:grid-cols-3 gap-3 sm:gap-4">
                {[
                  { icon: Zap, color: "bg-yellow-400", title: t("feat_fast"), desc: `${settings.ideaCount} ${t("feat_fast_desc")}` },
                  { icon: Target, color: "bg-pink-400", title: t("feat_precise"), desc: t("feat_precise_desc") },
                  { icon: TrendingUp, color: "bg-blue-400", title: t("feat_complete"), desc: t("feat_complete_desc") }
                ].map((item, i) => (
                  <div
                    key={i}
                    className={`${item.color} border-4 border-black p-4`}
                    style={{ boxShadow: "5px 5px 0px 0px rgba(0,0,0,1)" }}
                  >
                    <item.icon className="w-7 h-7 mb-2" />
                    <p className="font-black text-lg uppercase">{item.title}</p>
                    <p className="font-bold text-sm">{item.desc}</p>
                  </div>
                ))}
              </div>

              <div
                className="border-4 border-black bg-white p-4 sm:p-8"
                style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
              >
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-yellow-400 p-2.5 sm:p-3 border-4 border-black flex-shrink-0">
                      <Lightbulb className="w-6 h-6 sm:w-8 sm:h-8" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black uppercase leading-tight">{t("step1_title")}</h2>
                  </div>

                  <TemplateBar
                    t={t}
                    currentInput={userInput}
                    onApply={(template) => {
                      setUserInput(template.context || "");
                      setTemplateAudience(template.target_audience || "");
                    }}
                  />

                  <Textarea
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder={t("step1_placeholder")}
                    className="border-[3px] sm:border-4 border-black text-base sm:text-lg p-3 sm:p-4 font-bold min-h-[110px] focus:outline-none rounded-none transition-shadow focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                  />

                  {templateAudience && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="bg-blue-400 border-[3px] border-black font-black text-[11px] uppercase px-2 py-1 break-words">
                        {t("tpl_audience")}: {templateAudience}
                      </span>
                      <button
                        type="button"
                        onClick={() => setTemplateAudience("")}
                        aria-label={t("delete")}
                        className="bg-white border-[3px] border-black p-1 hover:bg-red-400"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <button
                    onClick={generateIdeas}
                    disabled={loading}
                    className="w-full bg-pink-400 text-black border-4 border-black font-black text-base sm:text-xl py-4 sm:py-7 uppercase flex items-center justify-center gap-2 sm:gap-3 disabled:opacity-60"
                    style={{ boxShadow: "5px 5px 0px 0px rgba(0,0,0,1)" }}
                  >
                    {loading ? (
                      <><Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" /> {t("generating")}</>
                    ) : (
                      <>
                        {t("generate_btn")}
                        <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === "ideas" && (
            <motion.div key="ideas" variants={stepVariants} initial="initial" animate="animate" exit="exit" className="space-y-4 sm:space-y-6">
              <div className="flex items-center justify-between gap-3 mb-2 sm:mb-4">
                <h2 className="text-2xl sm:text-3xl font-black uppercase leading-tight">{t("pick_idea")}</h2>
                <button
                  onClick={() => setStep("start")}
                  className="border-[3px] sm:border-4 border-black font-black uppercase text-xs sm:text-sm px-3 py-2 bg-white flex-shrink-0"
                  style={{ boxShadow: "3px 3px 0px 0px rgba(0,0,0,1)" }}
                >
                  {t("back")}
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
                {ideas.map((idea, index) => (
                  <IdeaCard
                    key={index}
                    idea={idea}
                    index={index}
                    color={colors[index % colors.length]}
                    t={t}
                    onSelect={() => startProject(idea)}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {step === "loading" && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center min-h-[300px] sm:min-h-[400px] gap-6">
              <div className="bg-blue-400 p-8 border-4 border-black" style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}>
                <Loader2 className="w-10 h-10 sm:w-14 sm:h-14 animate-spin" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black uppercase text-center">{t("generating_marketing")}</h2>
              <p className="font-bold text-black/60 text-center max-w-xs text-sm">{t("generating_marketing_sub")}</p>
            </motion.div>
          )}

          {step === "sales" && selectedIdea && (
            <motion.div key="sales" variants={stepVariants} initial="initial" animate="animate" exit="exit" className="space-y-4 sm:space-y-6">
              <SalesStep
                t={t}
                language={settings.language}
                idea={selectedIdea}
                marketing={marketingData}
                sessionId={sessionId}
                onBack={() => setStep("ideas")}
                onNext={() => setStep("roadmap")}
              />
            </motion.div>
          )}

          {step === "roadmap" && selectedIdea && (
            <motion.div key="roadmap" variants={stepVariants} initial="initial" animate="animate" exit="exit" className="space-y-4 sm:space-y-6">
              <RoadmapStep
                t={t}
                language={settings.language}
                idea={selectedIdea}
                sessionId={sessionId}
                onBack={() => setStep("sales")}
                onNewIdea={resetApp}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageShell>
  );
}