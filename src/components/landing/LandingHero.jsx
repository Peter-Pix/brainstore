import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";

export default function LandingHero({ copy }) {
  const { hero, nav } = copy;

  return (
    <header className="border-b-4 border-black bg-[#FAFAF9]">
      <div className="bg-black text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 h-14 flex items-center justify-between gap-3">
          <span className="font-heading font-black uppercase tracking-tight text-sm sm:text-base flex items-center gap-2">
            <span className="bg-yellow-400 text-black px-1.5 py-0.5 leading-none">B</span>
            Brainstore
          </span>
          <div className="flex items-center gap-3">
            <a
              href="#jak-to-funguje"
              className="hidden sm:inline font-black uppercase text-[11px] text-white/65 hover:text-white"
            >
              {nav.how}
            </a>
            <Link
              to="/"
              className="bg-yellow-400 text-black font-black uppercase text-[11px] px-3 py-2 hover:bg-white"
            >
              {nav.app}
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-8 py-12 sm:py-20 grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-14 items-center">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <p className="inline-block bg-black text-white font-black uppercase text-[10px] sm:text-xs tracking-[0.18em] px-2.5 py-1.5">
            {hero.kicker}
          </p>
          <h1 className="font-heading font-black uppercase text-[2rem] leading-[0.98] sm:text-5xl lg:text-6xl tracking-tight mt-5">
            {hero.title}
          </h1>
          <p className="font-bold text-base sm:text-lg text-black/70 mt-5 max-w-xl leading-relaxed">{hero.lead}</p>

          <div className="flex flex-wrap items-center gap-4 mt-7">
            <Link
              to="/"
              className="bg-black text-white border-4 border-black font-black uppercase text-sm sm:text-base px-5 py-3.5 inline-flex items-center gap-2 hover:bg-yellow-400 hover:text-black"
              style={{ boxShadow: "5px 5px 0px 0px rgba(0,0,0,1)" }}
            >
              {hero.cta} <ArrowRight className="w-5 h-5" />
            </Link>
            <a href="#jak-to-funguje" className="font-black uppercase text-xs border-b-4 border-yellow-400 pb-1">
              {hero.secondary}
            </a>
          </div>

          <ul className="flex flex-wrap gap-x-5 gap-y-2 mt-6">
            {hero.proof.map((item) => (
              <li key={item} className="flex items-center gap-1.5 font-bold text-xs text-black/60">
                <Check className="w-3.5 h-3.5 flex-shrink-0" /> {item}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12 }}
          className="border-4 border-black bg-white"
          style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
        >
          <div className="bg-black text-white px-4 py-2 flex items-center justify-between gap-2">
            <span className="font-black uppercase text-[10px] tracking-[0.18em]">{hero.panel.label}</span>
            <span className="bg-yellow-400 text-black font-black text-[10px] uppercase px-1.5 py-0.5 flex-shrink-0">
              {hero.panel.type}
            </span>
          </div>

          <div className="p-4 sm:p-5">
            <h2 className="font-heading font-black uppercase text-lg leading-tight">{hero.panel.name}</h2>

            <div className="flex items-end gap-2 mt-3">
              <span className="font-heading font-black text-4xl leading-none tabular-nums">{hero.panel.score}</span>
              <span className="font-black text-[10px] uppercase text-black/50 pb-1">{hero.panel.scoreLabel}</span>
            </div>

            <dl className="mt-4 border-y-2 border-black/10 divide-y-2 divide-black/10">
              {hero.panel.rows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 py-1.5">
                  <dt className="font-bold text-[11px] uppercase text-black/50">{row.label}</dt>
                  <dd className="font-black text-sm tabular-nums">{row.value}</dd>
                </div>
              ))}
            </dl>

            <p className="bg-yellow-400 border-[3px] border-black p-2.5 mt-4 font-bold text-xs leading-snug">
              {hero.panel.verdict}
            </p>

            <div className="flex flex-wrap gap-1.5 mt-3">
              {hero.panel.chips.map((chip) => (
                <span key={chip} className="border-2 border-black font-black text-[9px] uppercase px-1.5 py-1">
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </header>
  );
}