import { loadSettings } from "@/lib/SettingsContext";
import { landingCopy } from "@/lib/landingCopy";
import LandingHero from "@/components/landing/LandingHero";
import LandingValue from "@/components/landing/LandingValue";
import LandingBoard from "@/components/landing/LandingBoard";
import LandingCompare from "@/components/landing/LandingCompare";
import LandingClosing from "@/components/landing/LandingClosing";

export default function Landing() {
  const language = loadSettings().language;
  const copy = landingCopy[language] || landingCopy.cs;

  return (
    <div className="bg-[#FAFAF9] text-black">
      <LandingHero copy={copy} />
      <LandingValue copy={copy} />
      <LandingBoard copy={copy} />
      <LandingCompare copy={copy} />
      <LandingClosing copy={copy} />
    </div>
  );
}