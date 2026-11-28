import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const blocks = [
  {
    title: "Co Brainstore dělá",
    text: "Napíšeš jednou větou, co chceš prodávat, a aplikace z toho udělá projekt s čísly: kolik spustění spolkne, jaký zisk je realistický v prvním roce, jak silná je konkurence a jak dlouhá je cesta k prvnímu prodeji. Ke každému nápadu vznikne prodejní text s nabídkou a roadmapa krok za krokem.",
  },
  {
    title: "Rada, která nepřitaká",
    text: "Projekt projde radou tří manažerů. Jeden tlačí na prodej a cenu, druhý na proveditelnost, třetí hledá, co projekt položí. Jejich závěry se ukládají do ústavy projektu a všechny další výstupy se jí drží.",
  },
  {
    title: "Pro koho to je",
    text: "Pro živnostníky, malé firmy, OSVČ, studenty a každého, kdo zvažuje nový byznys a nechce do něj naslepo sypat peníze. Hodí se i pro toho, kdo má nápadů pět a potřebuje vybrat jeden.",
  },
  {
    title: "Kdo ho staví",
    text: "Brainstore staví malý nezávislý tým, který sám rozjíždí vlastní projekty a nástroj používá na sobě. Aplikace je postavená tak, aby ji zvládl ovládat i člověk bez technického zázemí.",
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-8 py-12 sm:py-20">
        <p className="font-black uppercase text-[10px] sm:text-xs tracking-[0.18em] text-black/45">Brainstore</p>
        <h1 className="mt-3 font-heading text-4xl sm:text-6xl font-black uppercase leading-[1.05]">
          O aplikaci
        </h1>
        <p className="mt-5 text-base sm:text-lg leading-relaxed text-black/70">
          Brainstore je nástroj pro lidi, kteří mají víc nápadů než času. Místo pocitů dostanou čísla,
          prodejní text a plán k prvnímu prodeji.
        </p>

        <div className="mt-10 space-y-6">
          {blocks.map((block) => (
            <section key={block.title} className="border-4 border-black bg-white p-5 sm:p-7 shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
              <h2 className="font-heading text-lg sm:text-2xl font-black uppercase">{block.title}</h2>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-black/75">{block.text}</p>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 border-4 border-black bg-yellow-400 px-6 py-3 font-black uppercase text-sm shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:bg-yellow-300"
          >
            Otestovat nápad <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/kontakt"
            className="inline-flex items-center justify-center gap-2 border-4 border-black bg-white px-6 py-3 font-black uppercase text-sm shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:bg-black hover:text-white"
          >
            Kontakt
          </Link>
        </div>
      </div>
    </div>
  );
}