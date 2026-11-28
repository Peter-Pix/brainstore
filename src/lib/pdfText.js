const PLURALS = {
  cs: {
    day: ["den", "dny", "dní"],
    week: ["týden", "týdny", "týdnů"],
    month: ["měsíc", "měsíce", "měsíců"],
  },
  pl: {
    day: ["dzień", "dni", "dni"],
    week: ["tydzień", "tygodnie", "tygodni"],
    month: ["miesiąc", "miesiące", "miesięcy"],
  },
};

const form = (n, forms) => (n === 1 ? forms[0] : n >= 2 && n <= 4 ? forms[1] : forms[2]);

const formatThousands = (digits) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");

// Stored estimates are sometimes English ("2-4 weeks") and money is written
// inconsistently ("20000 CZK"). The document shows one language and one money style.
export function cleanPdfText(value, language) {
  let text = String(value ?? "");

  text = text.replace(/(\d[\d\s]*?)\s*(?:CZK|Kč)/g, (match, num) => {
    const digits = num.replace(/\s/g, "");
    return digits.length >= 4 ? `${formatThousands(digits)}\u00A0Kč` : `${digits}\u00A0Kč`;
  });

  const plurals = PLURALS[language];
  if (plurals) {
    text = text.replace(
      /(\d+)(?:\s*[-–]\s*(\d+))?\s*(day|week|month)s?\b/gi,
      (match, a, b, unit) => {
        const last = Number(b || a);
        const word = form(last, plurals[unit.toLowerCase()]);
        return b ? `${a}–${b} ${word}` : `${a} ${word}`;
      }
    );
    text = text.replace(/\/\s*month\b/gi, language === "pl" ? "/miesiąc" : "/měsíc");
    text = text.replace(/\/\s*year\b/gi, language === "pl" ? "/rok" : "/rok");
  }

  return text;
}