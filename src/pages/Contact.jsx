import React from "react";
import { Link } from "react-router-dom";
import ContactForm from "@/components/contact/ContactForm";

export default function Contact() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-8 py-12 sm:py-20">
        <p className="font-black uppercase text-[10px] sm:text-xs tracking-[0.18em] text-black/45">Brainstore</p>
        <h1 className="mt-3 font-heading text-4xl sm:text-6xl font-black uppercase leading-[1.05]">Kontakt</h1>
        <p className="mt-5 text-base sm:text-lg leading-relaxed text-black/70">
          Napiš nám, co potřebuješ vyřešit: dotaz k aplikaci, nápad na vylepšení nebo problém s projektem.
          Zpráva jde přímo zakladateli, ne do obecné schránky.
        </p>

        <div className="mt-10">
          <ContactForm />
        </div>

        <p className="mt-6 text-sm text-black/60">
          Nechceš psát? Projdi si nejdřív{" "}
          <Link to="/o-aplikaci" className="font-bold underline">
            stránku o aplikaci
          </Link>
          .
        </p>
      </div>
    </div>
  );
}