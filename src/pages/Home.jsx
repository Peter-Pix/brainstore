import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Textarea } from "@/components/ui/textarea";
import { Lightbulb, Rocket, Sparkles, ArrowRight, Loader2, Copy, CheckCircle, Zap, TrendingUp, Target, Megaphone } from "lucide-react";
import { toast } from "sonner";
import { getT } from "@/lib/translations";
import { loadSettings } from "@/lib/SettingsContext";

export default function Home() {
  const settings = loadSettings();
  const t = getT(settings.language);
  const [step, setStep] = useState("start");
  const [userInput, setUserInput] = useState("");
  const [ideas, setIdeas] = useState([]);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [marketingData, setMarketingData] = useState(null);
  const [finalPrompt, setFinalPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateIdeas = async () => {
    setLoading(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an expert on AI tools and startups. The user wants to brainstorm AI tool ideas.

User context: "${userInput || 'General AI tools for business'}"

Generate ${settings.ideaCount} specific monetizable AI tool ideas. Each idea must be practical and realistic.
Respond in this language: ${settings.language === 'cs' ? 'Czech' : settings.language === 'pl' ? 'Polish' : 'English'}.

Respond JSON:
{
  "ideas": [
    {
      "title": "Tool name",
      "description": "Short description (2-3 sentences)",
      "target_audience": "Who it's for",
      "monetization": "How to monetize",
      "why_it_works": "Why it will work"
    }
  ]
}`,
        response_json_schema: {
          type: "object",
          properties: {
            ideas: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  target_audience: { type: "string" },
                  monetization: { type: "string" },
                  why_it_works: { type: "string" }
                }
              }
            }
          }
        }
      });
      setIdeas(result.ideas);
      setStep("ideas");
    } catch (error) {
      toast.error(t("generating"));
    }
    setLoading(false);
  };

  const generateMarketing = async (idea) => {
    setSelectedIdea(idea);
    setLoading(true);
    setStep("loading");
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a marketing expert. Create a complete marketing strategy for this AI tool:

Name: ${idea.title}
Description: ${idea.description}
Target audience: ${idea.target_audience}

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
      setStep("marketing");
    } catch (error) {
      toast.error(t("generating_marketing"));
      setStep("ideas");
    }
    setLoading(false);
  };

  const generatePromptForCoder = async () => {
    setLoading(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an expert at writing prompts for AI coders. Create a PERFECT, DETAILED prompt for the base44 AI coder.

Tool info:
Name: ${selectedIdea.title}
Description: ${selectedIdea.description}
Target audience: ${selectedIdea.target_audience}
Monetization: ${selectedIdea.monetization}

Marketing USPs:
${marketingData.usps.join('\n')}

IMPORTANT: The prompt must be:
- In ${settings.language === 'cs' ? 'Czech' : settings.language === 'pl' ? 'Polish' : 'English'}
- Extremely detailed and specific
- Include all features and functionality
- Describe exact UI/UX requirements
- Include database entities
- Explain the app workflow
- Written so the AI coder creates a complete, usable app on the first try

Create this perfect prompt as one coherent paragraph.`,
        response_json_schema: {
          type: "object",
          properties: { prompt: { type: "string" } }
        }
      });
      setFinalPrompt(result.prompt);
      setStep("prompt");
      await base44.entities.IdeaSession.create({
        idea_title: selectedIdea.title,
        idea_description: selectedIdea.description,
        target_audience: selectedIdea.target_audience,
        monetization: selectedIdea.monetization,
        marketing_ideas: marketingData.marketing_tactics,
        final_prompt: result.prompt,
        status: "completed"
      });
    } catch (error) {
      toast.error(t("generating_prompt"));
    }
    setLoading(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(finalPrompt);
    setCopied(true);
    toast.success(t("copied"));
    setTimeout(() => setCopied(false), 2000);
  };

  const resetApp = () => {
    setStep("start");
    setUserInput("");
    setIdeas([]);
    setSelectedIdea(null);
    setMarketingData(null);
    setFinalPrompt("");
    setCopied(false);
  };

  const colors = ["bg-yellow-400", "bg-pink-400", "bg-blue-400", "bg-green-400"];

  const stepVariants = {
    initial: { opacity: 0, x: 60, scale: 0.97 },
    animate: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
    exit: { opacity: 0, x: -60, scale: 0.97, transition: { duration: 0.25 } }
  };

  const cardVariants = {
    initial: { opacity: 0, y: 40 },
    animate: (i) => ({
      opacity: 1, y: 0,
      transition: { duration: 0.4, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }
    })
  };

  const navSteps = [
    { id: "start", label: t("nav_step_idea"), icon: Lightbulb },
    { id: "ideas", label: t("nav_step_pick"), icon: Sparkles },
    { id: "marketing", label: t("nav_step_marketing"), icon: Megaphone },
    { id: "prompt", label: t("nav_step_prompt"), icon: Rocket },
  ];
  const stepIndex = { start: 0, ideas: 1, loading: 1, marketing: 2, prompt: 3 };
  const currentStepIndex = stepIndex[step] ?? 0;

  return (
    <div className="min-h-screen bg-[#FAFAF9] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">

        {/* Step Progress Bar */}
        <div className="mb-8 flex items-center gap-0 overflow-x-auto pb-1">
          {navSteps.map((s, i) => {
            const Icon = s.icon;
            const isActive = i === currentStepIndex;
            const isDone = i < currentStepIndex;
            return (
              <React.Fragment key={s.id}>
                <motion.div
                  className={`flex items-center gap-2 px-4 py-2 border-4 border-black font-black text-sm uppercase whitespace-nowrap select-none
                    ${isActive ? "bg-black text-white" : isDone ? "bg-green-400 text-black" : "bg-white text-black/40"}`}
                  style={isActive ? { boxShadow: "4px 4px 0px 0px rgba(255,200,0,1)" } : {}}
                  animate={isActive ? { scale: [1, 1.04, 1] } : { scale: 1 }}
                  transition={isActive ? { repeat: Infinity, duration: 2, ease: "easeInOut" } : {}}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{s.label}</span>
                  <span className="sm:hidden">{i + 1}</span>
                </motion.div>
                {i < navSteps.length - 1 && (
                  <div className={`h-0 w-8 border-t-4 border-black flex-shrink-0 ${isDone ? "border-green-400" : ""}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Header */}
        <div className="mb-12">
          <motion.div
            className="inline-block bg-black text-white px-6 py-3 border-4 border-black mb-6 -rotate-1 cursor-default"
            style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
            whileHover={{ rotate: 1, scale: 1.02, boxShadow: "12px 12px 0px 0px rgba(0,0,0,1)" }}
            transition={{ duration: 0.2 }}
          >
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
              {t("app_title")}
            </h1>
          </motion.div>
          <p className="text-xl font-bold max-w-2xl">
            {t("app_subtitle")}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {/* START */}
          {step === "start" && (
            <motion.div key="start" variants={stepVariants} initial="initial" animate="animate" exit="exit" className="space-y-6">
              {/* Feature pills */}
              <div className="grid md:grid-cols-3 gap-4 mb-8">
                {[
                  { icon: Zap, color: "bg-yellow-400", title: t("feat_fast"), desc: `${settings.ideaCount} ${t("feat_fast_desc")}`, rot: "-rotate-1" },
                  { icon: Target, color: "bg-pink-400", title: t("feat_precise"), desc: t("feat_precise_desc"), rot: "rotate-1" },
                  { icon: TrendingUp, color: "bg-blue-400", title: t("feat_complete"), desc: t("feat_complete_desc"), rot: "-rotate-[0.5deg]" }
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    className={`${item.color} border-4 border-black p-4 cursor-default`}
                    style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0, rotate: [-1, 1, -0.5][i] }}
                    transition={{ delay: i * 0.08, duration: 0.35 }}
                    whileHover={{ y: -5, rotate: 0, boxShadow: "10px 10px 0px 0px rgba(0,0,0,1)" }}
                  >
                    <item.icon className="w-8 h-8 mb-2" />
                    <p className="font-black text-xl uppercase">{item.title}</p>
                    <p className="font-bold text-sm">{item.desc}</p>
                  </motion.div>
                ))}
              </div>

              <motion.div
                className="border-4 border-black bg-white p-8"
                style={{ boxShadow: "12px 12px 0px 0px rgba(0,0,0,1)" }}
                whileHover={{ boxShadow: "16px 16px 0px 0px rgba(0,0,0,1)", x: -2, y: -2 }}
                transition={{ duration: 0.2 }}
              >
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <motion.div
                      className="bg-yellow-400 p-3 border-4 border-black"
                      animate={{ rotate: [0, -5, 5, -3, 0] }}
                      transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                    >
                      <Lightbulb className="w-8 h-8" />
                    </motion.div>
                    <h2 className="text-2xl font-black uppercase">{t("step1_title")}</h2>
                  </div>

                  <Textarea
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder={t("step1_placeholder")}
                    className="border-4 border-black text-lg p-4 font-bold min-h-[120px] focus:outline-none rounded-none transition-shadow focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                  />

                  <motion.button
                    onClick={generateIdeas}
                    disabled={loading}
                    className="w-full bg-pink-400 text-black border-4 border-black font-black text-xl py-7 uppercase flex items-center justify-center gap-3 disabled:opacity-60"
                    style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
                    whileHover={!loading ? { x: 2, y: 2, boxShadow: "3px 3px 0px 0px rgba(0,0,0,1)" } : {}}
                    whileTap={!loading ? { x: 5, y: 5, boxShadow: "1px 1px 0px 0px rgba(0,0,0,1)" } : {}}
                    transition={{ duration: 0.1 }}
                  >
                    {loading ? (
                      <><Loader2 className="w-6 h-6 animate-spin" /> {t("generating")}</>
                    ) : (
                      <>
                        {t("generate_btn")}
                        <motion.span animate={{ rotate: [0, 20, -20, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
                          <Sparkles className="w-6 h-6" />
                        </motion.span>
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* IDEAS */}
          {step === "ideas" && (
            <motion.div key="ideas" variants={stepVariants} initial="initial" animate="animate" exit="exit" className="space-y-6">
              <div className="flex items-center justify-between mb-8">
                <motion.h2
                  className="text-3xl font-black uppercase"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  {t("pick_idea")}
                </motion.h2>
                <motion.button
                  onClick={() => setStep("start")}
                  className="border-4 border-black font-black px-4 py-2 bg-white"
                  style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
                  whileHover={{ x: 2, y: 2, boxShadow: "2px 2px 0px 0px rgba(0,0,0,1)" }}
                  whileTap={{ x: 4, y: 4, boxShadow: "0px 0px 0px 0px rgba(0,0,0,1)" }}
                >
                  {t("back")}
                </motion.button>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {ideas.map((idea, index) => (
                  <motion.div
                    key={index}
                    custom={index}
                    variants={cardVariants}
                    initial="initial"
                    animate="animate"
                    className={`border-4 border-black ${colors[index]} p-6 cursor-pointer`}
                    style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
                    whileHover={{ y: -6, scale: 1.02, boxShadow: "14px 14px 0px 0px rgba(0,0,0,1)" }}
                    transition={{ duration: 0.2 }}
                    onClick={() => generateMarketing(idea)}
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-2xl font-black uppercase leading-tight">{idea.title}</h3>
                        <motion.span
                          className="bg-black text-white font-black text-xl w-10 h-10 flex items-center justify-center flex-shrink-0"
                          whileHover={{ scale: 1.2, rotate: 10 }}
                        >
                          {index + 1}
                        </motion.span>
                      </div>
                      <p className="font-bold text-black/80">{idea.description}</p>

                      <div className="space-y-2">
                        {[
                          { emoji: "🎯", text: idea.target_audience, label: t("target") },
                          { emoji: "💰", text: idea.monetization, label: t("monetization") },
                        ].map((row, ri) => (
                          <motion.div
                            key={ri}
                            className="bg-white border-[3px] border-black p-3"
                            whileHover={{ x: 5 }}
                            transition={{ duration: 0.15 }}
                          >
                            <p className="font-bold text-sm">{row.emoji} {row.text}</p>
                          </motion.div>
                        ))}
                        <motion.div
                          className="bg-black text-white p-3"
                          whileHover={{ x: 5 }}
                          transition={{ duration: 0.15 }}
                        >
                          <p className="font-bold text-sm">✨ {idea.why_it_works}</p>
                        </motion.div>
                      </div>

                      <motion.button
                        className="w-full bg-black text-white border-4 border-black font-black uppercase flex items-center justify-center gap-2 py-3"
                        style={{ boxShadow: "4px 4px 0px 0px rgba(255,255,255,0.4)" }}
                        whileHover={{ gap: "20px" }}
                        transition={{ duration: 0.2 }}
                      >
                        {t("select_idea")}
                        <ArrowRight className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* LOADING */}
          {step === "loading" && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center min-h-[400px] space-y-8">
              <div className="relative">
                <motion.div
                  className="bg-blue-400 p-10 border-4 border-black"
                  style={{ boxShadow: "12px 12px 0px 0px rgba(0,0,0,1)" }}
                  animate={{ rotate: [0, -3, 3, -3, 0], scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                >
                  <Loader2 className="w-16 h-16 animate-spin" />
                </motion.div>
                <motion.div
                  className="absolute -top-3 -right-3 bg-yellow-400 border-4 border-black w-8 h-8"
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                />
                <motion.div
                  className="absolute -bottom-3 -left-3 bg-pink-400 border-4 border-black w-6 h-6"
                  animate={{ scale: [1, 1.4, 1] }}
                  transition={{ repeat: Infinity, duration: 1.1, delay: 0.3 }}
                />
              </div>
              <motion.h2
                className="text-3xl font-black uppercase"
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ repeat: Infinity, duration: 1.2 }}
              >
                {t("generating_marketing")}
              </motion.h2>
              <p className="font-bold text-black/60 text-center max-w-xs">{t("generating_marketing_sub")}</p>
            </motion.div>
          )}

          {/* MARKETING */}
          {step === "marketing" && marketingData && (
            <motion.div key="marketing" variants={stepVariants} initial="initial" animate="animate" exit="exit" className="space-y-6">
              <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
                <div>
                  <motion.h2
                    className="text-3xl font-black uppercase mb-2"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {t("marketing_strategy")}
                  </motion.h2>
                  <motion.div
                    className="inline-block bg-pink-400 border-4 border-black px-4 py-1 -rotate-1"
                    style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                  >
                    <p className="font-black uppercase">{selectedIdea.title}</p>
                  </motion.div>
                </div>
              </div>

              {/* Asymmetric 2-col grid */}
              <div className="grid md:grid-cols-2 gap-6">
                {[
                  { title: t("usps_title"), emoji: "💎", color: "bg-yellow-400", items: marketingData.usps, hoverColor: "#fef08a", offset: "md:mt-4" },
                  { title: t("channels_title"), emoji: "📢", color: "bg-green-400", items: marketingData.channels, hoverColor: "#bbf7d0", offset: "" },
                  { title: t("tactics_title"), emoji: "🎯", color: "bg-pink-400", items: marketingData.marketing_tactics, hoverColor: "#fce7f3", offset: "md:-mt-4" },
                  { title: t("viral_title"), emoji: "🚀", color: "bg-blue-400", items: marketingData.viral_ideas, hoverColor: "#dbeafe", offset: "" },
                ].map((section, si) => (
                  <motion.div
                    key={si}
                    className={`border-4 border-black ${section.color} p-6 ${section.offset}`}
                    style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
                    initial={{ opacity: 0, x: si % 2 === 0 ? -30 : 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + si * 0.08 }}
                    whileHover={{ boxShadow: "12px 12px 0px 0px rgba(0,0,0,1)", x: -2, y: -2 }}
                  >
                    <h3 className="text-2xl font-black uppercase mb-4 flex items-center gap-2">
                      <div className="bg-black text-white p-2 border-2 border-black">{section.emoji}</div>
                      {section.title}
                    </h3>
                    <div className="space-y-3">
                      {section.items.map((item, i) => (
                        <motion.div
                          key={i}
                          className="bg-white border-[3px] border-black p-4 flex items-start gap-3 cursor-default"
                          initial={{ opacity: 0, x: si % 2 === 0 ? -15 : 15 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.2 + si * 0.08 + i * 0.07 }}
                          whileHover={{ x: 6, backgroundColor: section.hoverColor }}
                        >
                          <span className="bg-black text-white font-black text-xs px-2 py-1 flex-shrink-0 mt-0.5">{i + 1}</span>
                          <p className="font-bold">{item}</p>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.button
                onClick={generatePromptForCoder}
                disabled={loading}
                className="w-full bg-black text-white border-4 border-black font-black text-2xl py-8 uppercase flex items-center justify-center gap-3 disabled:opacity-60"
                style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                whileHover={!loading ? { x: 2, y: 2, boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" } : {}}
                whileTap={!loading ? { x: 6, y: 6, boxShadow: "1px 1px 0px 0px rgba(0,0,0,1)" } : {}}
              >
                {loading ? (
                  <><Loader2 className="w-8 h-8 animate-spin" /> {t("generating_prompt")}</>
                ) : (
                  <>
                    {t("generate_prompt_btn")}
                    <motion.span animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 1 }}>
                      <Rocket className="w-8 h-8" />
                    </motion.span>
                  </>
                )}
              </motion.button>
            </motion.div>
          )}

          {/* FINAL PROMPT */}
          {step === "prompt" && (
            <motion.div key="prompt" variants={stepVariants} initial="initial" animate="animate" exit="exit" className="space-y-6">
              <motion.div
                className="bg-green-400 border-4 border-black p-8 -rotate-1"
                style={{ boxShadow: "12px 12px 0px 0px rgba(0,0,0,1)" }}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <div className="flex items-center gap-4">
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 400 }}
                  >
                    <CheckCircle className="w-12 h-12" />
                  </motion.div>
                  <div>
                    <h2 className="text-4xl font-black uppercase">{t("done")}</h2>
                    <p className="text-xl font-bold">{t("done_sub")}</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="border-4 border-black bg-white p-8"
                style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <h3 className="text-2xl font-black uppercase">{t("copy_paste")}</h3>
                    <motion.button
                      onClick={copyToClipboard}
                      className={`${copied ? 'bg-green-400' : 'bg-yellow-400'} text-black border-4 border-black font-black uppercase flex items-center gap-2 px-4 py-2`}
                      style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
                      whileHover={{ x: 2, y: 2, boxShadow: "2px 2px 0px 0px rgba(0,0,0,1)" }}
                      whileTap={{ x: 4, y: 4, boxShadow: "0px 0px 0px 0px rgba(0,0,0,1)" }}
                      animate={copied ? { scale: [1, 1.1, 1] } : {}}
                    >
                      {copied ? <><CheckCircle className="w-5 h-5" /> {t("copied")}</> : <><Copy className="w-5 h-5" /> {t("copy")}</>}
                    </motion.button>
                  </div>

                  <div className="bg-gray-50 border-4 border-black p-6 max-h-[500px] overflow-y-auto">
                    <p className="font-bold text-lg leading-relaxed whitespace-pre-wrap">{finalPrompt}</p>
                  </div>

                  <div className="flex gap-4 flex-wrap">
                    {[
                      { label: t("copy_prompt"), icon: Copy, color: "bg-pink-400", action: copyToClipboard },
                      { label: t("new_idea"), icon: Sparkles, color: "bg-blue-400", action: resetApp },
                    ].map((btn, i) => (
                      <motion.button
                        key={i}
                        onClick={btn.action}
                        className={`flex-1 ${btn.color} text-black border-4 border-black font-black text-xl py-5 uppercase flex items-center justify-center gap-2 min-w-[200px]`}
                        style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
                        whileHover={{ x: 2, y: 2, boxShadow: "3px 3px 0px 0px rgba(0,0,0,1)" }}
                        whileTap={{ x: 5, y: 5, boxShadow: "0px 0px 0px 0px rgba(0,0,0,1)" }}
                      >
                        <btn.icon className="w-6 h-6" /> {btn.label}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="border-4 border-black bg-yellow-400 p-6 rotate-1"
                style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                whileHover={{ rotate: 0, boxShadow: "12px 12px 0px 0px rgba(0,0,0,1)", x: -2, y: -2 }}
              >
                <h3 className="text-xl font-black uppercase mb-3">🎯 {t("what_now")}</h3>
                <ol className="space-y-2 font-bold">
                  {(t("steps_after") || []).map((s, i) => (
                    <motion.li
                      key={i}
                      className="flex items-center gap-3"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + i * 0.08 }}
                    >
                      <span className="bg-black text-white font-black w-7 h-7 flex items-center justify-center flex-shrink-0 text-sm">{i + 1}</span>
                      {s}
                    </motion.li>
                  ))}
                </ol>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}