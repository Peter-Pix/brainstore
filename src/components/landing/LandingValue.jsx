import Section from "@/components/landing/Section";

export default function LandingValue({ copy }) {
  const { problem, steps, results } = copy;

  return (
    <>
      <Section kicker={problem.kicker} title={problem.title}>
        <div className="grid sm:grid-cols-3 gap-4">
          {problem.items.map((item, index) => (
            <div
              key={item.title}
              className="border-4 border-black bg-white p-4 sm:p-5"
              style={{ boxShadow: "5px 5px 0px 0px rgba(0,0,0,1)" }}
            >
              <span className="inline-block bg-red-400 border-2 border-black font-black text-xs px-1.5 py-0.5">
                {index + 1}
              </span>
              <h3 className="font-heading font-black uppercase text-base leading-tight mt-3">{item.title}</h3>
              <p className="font-bold text-sm text-black/65 leading-relaxed mt-2">{item.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section kicker={steps.kicker} title={steps.title} id="jak-to-funguje" className="border-y-4 border-black bg-white">
        <ol className="grid md:grid-cols-3 gap-4">
          {steps.items.map((item) => (
            <li key={item.n} className="border-4 border-black bg-[#FAFAF9] p-4 sm:p-5">
              <span className="font-heading font-black text-4xl sm:text-5xl leading-none text-black/15">{item.n}</span>
              <h3 className="font-heading font-black uppercase text-lg leading-tight mt-2">{item.title}</h3>
              <p className="font-bold text-sm text-black/65 leading-relaxed mt-2">{item.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section kicker={results.kicker} title={results.title}>
        <div className="grid sm:grid-cols-2 gap-4">
          {results.items.map((item) => (
            <div
              key={item.title}
              className="border-4 border-black bg-white p-4 sm:p-6"
              style={{ boxShadow: "5px 5px 0px 0px rgba(0,0,0,1)" }}
            >
              <h3 className="font-heading font-black uppercase text-lg leading-tight flex items-start gap-2">
                <span className="bg-yellow-400 border-2 border-black w-3 h-3 mt-1.5 flex-shrink-0" />
                {item.title}
              </h3>
              <p className="font-bold text-sm text-black/65 leading-relaxed mt-2">{item.text}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}