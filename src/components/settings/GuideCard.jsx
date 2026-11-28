import { BookOpen, CheckCircle2, Lightbulb } from "lucide-react";

export default function GuideCard({ t }) {
  const steps = [1, 2, 3, 4, 5, 6, 7].map((n) => ({
    title: t(`guide_step${n}_title`),
    desc: t(`guide_step${n}_desc`),
  }));
  const tips = [1, 2, 3, 4].map((n) => t(`guide_tip${n}`));

  return (
    <div className="border-4 border-black bg-white" style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}>
      <div className="bg-yellow-400 border-b-4 border-black p-4 flex items-center gap-3">
        <div className="bg-black text-white p-2 border-4 border-black flex-shrink-0">
          <BookOpen className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="font-black uppercase text-lg leading-none">{t("guide_title")}</p>
          <p className="font-bold text-xs text-black/70 mt-1">{t("guide_subtitle")}</p>
        </div>
      </div>

      <ol className="p-5 space-y-4">
        {steps.map((step, i) => (
          <li key={i} className="flex gap-3">
            <span className="bg-black text-white font-black text-sm w-7 h-7 flex items-center justify-center flex-shrink-0">
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="font-black uppercase text-sm">{step.title}</p>
              <p className="font-bold text-sm text-black/70 leading-relaxed">{step.desc}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="border-t-4 border-black bg-blue-400 p-5">
        <p className="font-black uppercase text-sm flex items-center gap-2 mb-2">
          <Lightbulb className="w-4 h-4" /> {t("guide_tips_title")}
        </p>
        <ul className="space-y-2">
          {tips.map((tip, i) => (
            <li key={i} className="flex gap-2 font-bold text-sm leading-relaxed">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}