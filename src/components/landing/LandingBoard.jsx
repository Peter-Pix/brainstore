import Section from "@/components/landing/Section";

export default function LandingBoard({ copy }) {
  const { board } = copy;

  return (
    <Section kicker={board.kicker} title={board.title} dark className="border-y-4 border-black bg-black text-white">
      <p className="font-bold text-sm sm:text-base text-white/70 leading-relaxed max-w-3xl">{board.lead}</p>

      <div className="grid md:grid-cols-3 gap-4 mt-7">
        {board.members.map((member) => (
          <div key={member.role} className="border-4 border-white bg-[#111111] flex flex-col">
            <div className={`${member.color} text-black border-b-4 border-white px-3 py-2 flex items-center justify-between gap-2`}>
              <span className="font-black uppercase text-xs tracking-[0.14em]">{member.role}</span>
              <span className="font-black text-[10px] uppercase text-black/60">{member.title}</span>
            </div>
            <div className="p-4 sm:p-5 flex flex-col flex-1">
              <p className="font-heading text-lg leading-snug text-yellow-400">„{member.quote}“</p>
              <p className="font-bold text-sm text-white/60 leading-relaxed mt-3">{member.text}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}