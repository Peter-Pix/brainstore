import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import Section from "@/components/landing/Section";

export default function LandingClosing({ copy }) {
  const { faq, finalCta, footer, nav } = copy;

  return (
    <>
      <Section kicker={faq.kicker} title={faq.title}>
        <div className="space-y-2.5 max-w-3xl">
          {faq.items.map((item) => (
            <details key={item.q} className="group border-4 border-black bg-white">
              <summary className="cursor-pointer list-none px-4 py-3 flex items-center justify-between gap-3">
                <span className="font-black uppercase text-xs sm:text-sm leading-snug">{item.q}</span>
                <Plus className="w-4 h-4 flex-shrink-0 transition-transform group-open:rotate-45" />
              </summary>
              <p className="px-4 pb-4 font-bold text-sm text-black/65 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section className="bg-black text-white border-y-4 border-black">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 py-12 sm:py-16 text-center">
          <h2 className="font-heading font-black uppercase text-2xl sm:text-4xl leading-tight max-w-2xl mx-auto">
            {finalCta.title}
          </h2>
          <p className="font-bold text-sm sm:text-base text-white/60 mt-3 max-w-xl mx-auto">{finalCta.lead}</p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 bg-yellow-400 text-black border-4 border-yellow-400 font-black uppercase text-sm sm:text-base px-6 py-3.5 hover:bg-white"
          >
            {finalCta.cta} <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <footer className="bg-[#FAFAF9]">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 py-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-heading font-black uppercase text-sm flex items-center gap-2">
              <span className="bg-yellow-400 border-2 border-black px-1.5 py-0.5 leading-none">B</span> Brainstore
            </p>
            <p className="font-bold text-xs text-black/50 mt-1">{footer.tagline}</p>
          </div>
          <div className="flex items-center gap-4">
            <p className="font-bold text-[11px] text-black/40">{footer.rights}</p>
            <Link to="/" className="font-black uppercase text-[11px] border-b-2 border-black pb-0.5">
              {nav.app}
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}