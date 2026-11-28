import { Check, X } from "lucide-react";
import Section from "@/components/landing/Section";

export default function LandingCompare({ copy }) {
  const { compare, forWhom } = copy;

  return (
    <>
      <Section kicker={compare.kicker} title={compare.title}>
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          <div>
            <p className="font-bold text-sm sm:text-base text-black/70 leading-relaxed">{compare.lead}</p>
            <ul className="space-y-2.5 mt-5">
              {compare.bullets.map((bullet) => (
                <li key={bullet} className="flex gap-2 font-bold text-sm leading-relaxed">
                  <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-4 border-black bg-white" style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}>
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-black text-white">
                  {compare.table.head.map((cell, index) => (
                    <th
                      key={cell}
                      className={`font-black uppercase text-[10px] tracking-wider px-3 py-2 text-left ${
                        index === 0 ? "" : "text-right"
                      }`}
                    >
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compare.table.rows.map((row, rowIndex) => (
                  <tr key={row[0]} className={rowIndex > 0 ? "border-t-2 border-black/10" : ""}>
                    <td className="font-bold text-xs sm:text-sm px-3 py-2.5">{row[0]}</td>
                    <td className="px-3 py-2.5 text-right">
                      <span className="bg-yellow-400 border-2 border-black font-black text-[11px] px-1.5 py-0.5 tabular-nums">
                        {row[1]}
                      </span>
                    </td>
                    <td className="font-bold text-xs text-black/60 px-3 py-2.5 text-right whitespace-nowrap">{row[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Section>

      <Section kicker={forWhom.kicker} title={forWhom.title} className="border-y-4 border-black bg-white">
        <div className="grid md:grid-cols-2 gap-4">
          <ul className="border-4 border-black bg-green-50 p-4 sm:p-5 space-y-2.5">
            {forWhom.yes.map((item) => (
              <li key={item} className="flex gap-2 font-bold text-sm leading-relaxed">
                <Check className="w-4 h-4 flex-shrink-0 mt-0.5" /> <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="border-4 border-black bg-red-50 p-4 sm:p-5">
            <p className="font-heading font-black uppercase text-sm mb-2.5">{forWhom.noTitle}</p>
            <ul className="space-y-2.5">
              {forWhom.no.map((item) => (
                <li key={item} className="flex gap-2 font-bold text-sm text-black/70 leading-relaxed">
                  <X className="w-4 h-4 flex-shrink-0 mt-0.5" /> <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </>
  );
}