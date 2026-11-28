import { useState } from "react";
import { BookOpen, CheckCircle2, ChevronDown, Lightbulb } from "lucide-react";

export default function GuideCard({ t }) {
  const [open, setOpen] = useState(false);
  const steps = [1, 2, 3, 4, 5, 6, 7].map((n) => ({
    title: t(`guide_step${n}_title`),
    desc: t(`guide_step${n}_desc`),
  }));
  const tips = [1, 2, 3, 4].map((n) => t(`guide_tip${n}`));

  return (
    <div className="border-4 border-black bg-white" style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={`w-full bg-yellow-400 p-3 sm:p-4 flex items-center gap-3 text-left ${
          open ? "border-b-4 border-black" : ""
        }`}
      >
        <div className="bg-black text-white p-2 border-[3px] border-black flex-shrink-0">
          <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-black uppercase text-sm sm:text-lg leading-tight">{t("guide_title")}</p>
          <p className="font-bold text-[11px] sm:text-xs text-black/70 mt-0.5">
            {open ? t("guide_subtitle") : t("guide_collapsed_hint")}
          </p>
        </div>
        <ChevronDown
          className={`w-5 h-5 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <>
          <ol className="p-4 sm:p-5 space-y-3 sm:space-y-4">
            {steps.map((step, i) => (
              <li key={i} className="flex gap-2.5 sm:gap-3">
                <span className="bg-black text-white font-black text-xs sm:text-sm w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-black uppercase text-xs sm:text-sm">{step.title}</p>
                  <p className="font-bold text-xs sm:text-sm text-black/70 leading-relaxed break-words">
                    {step.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="border-t-4 border-black bg-blue-400 p-4 sm:p-5">
            <p className="font-black uppercase text-xs sm:text-sm flex items-center gap-2 mb-2">
              <Lightbulb className="w-4 h-4 flex-shrink-0" /> {t("guide_tips_title")}
            </p>
            <ul className="space-y-2">
              {tips.map((tip, i) => (
                <li key={i} className="flex gap-2 font-bold text-xs sm:text-sm leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span className="min-w-0 break-words">{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}