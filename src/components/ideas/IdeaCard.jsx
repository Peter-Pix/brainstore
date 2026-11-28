import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import ResearchPanel from "@/components/ideas/ResearchPanel";
import { VERDICT_STYLES, verdictLabel, hasResearch } from "@/lib/research";

export default function IdeaCard({ idea, index, color, t, onSelect }) {
  const [open, setOpen] = useState(false);
  const verdict = verdictLabel(t, idea.verdict);
  const showResearch = hasResearch(idea) || Boolean(idea.verdict_reason);

  const rows = [
    { emoji: "🎯", text: idea.target_audience },
    { emoji: "💰", text: idea.monetization },
  ].filter((row) => row.text);

  return (
    <motion.div
      className={`border-[3px] sm:border-4 border-black ${color} p-4 sm:p-6 cursor-pointer`}
      style={{ boxShadow: "5px 5px 0px 0px rgba(0,0,0,1)" }}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6, scale: 1.01, boxShadow: "14px 14px 0px 0px rgba(0,0,0,1)" }}
      onClick={onSelect}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-xl sm:text-2xl font-black uppercase leading-tight break-words min-w-0">{idea.title}</h3>
          <motion.span
            className="bg-black text-white font-black text-xl w-10 h-10 flex items-center justify-center flex-shrink-0"
            whileHover={{ scale: 1.2, rotate: 10 }}
          >
            {index + 1}
          </motion.span>
        </div>

        {(verdict || idea.business_type) && (
          <div className="flex items-center gap-2 flex-wrap">
            {idea.business_type && (
              <span className="bg-black text-white border-[3px] border-black font-black text-[10px] sm:text-[11px] px-2.5 py-1 uppercase tracking-wide break-words">
                {idea.business_type}
              </span>
            )}
            {verdict && (
              <span
                className={`${VERDICT_STYLES[idea.verdict]} border-[3px] border-black font-black text-[10px] sm:text-[11px] px-2.5 py-1 uppercase tracking-wide`}
              >
                {verdict}
              </span>
            )}
          </div>
        )}

        <p className="font-bold text-black/80">{idea.description}</p>

        <div className="space-y-2">
          {rows.map((row, ri) => (
            <motion.div
              key={ri}
              className="bg-white border-[3px] border-black p-3"
              whileHover={{ x: 5 }}
              transition={{ duration: 0.15 }}
            >
              <p className="font-bold text-sm">
                {row.emoji} {row.text}
              </p>
            </motion.div>
          ))}
          {idea.why_it_works && (
            <motion.div
              className="bg-black text-white p-3"
              whileHover={{ x: 5 }}
              transition={{ duration: 0.15 }}
            >
              <p className="font-bold text-sm">✨ {idea.why_it_works}</p>
            </motion.div>
          )}
        </div>

        {showResearch && (
          <div onClick={(e) => e.stopPropagation()}>
            <motion.button
              onClick={() => setOpen((o) => !o)}
              className="w-full bg-white border-[3px] border-black font-black uppercase text-xs py-2 px-3 flex items-center justify-between gap-2"
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="flex items-center gap-2">
                <Search className="w-4 h-4" />
                {t("research_toggle")}
              </span>
              <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="w-4 h-4" />
              </motion.span>
            </motion.button>
            <AnimatePresence>
              {open && <ResearchPanel research={idea} t={t} />}
            </AnimatePresence>
          </div>
        )}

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
  );
}