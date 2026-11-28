export const languageName = (language) =>
  language === "cs" ? "Czech" : language === "pl" ? "Polish" : "English";

// The board constitution is the single binding context every generation follows.
export const constitutionBlock = (constitution) =>
  constitution
    ? `\nPROJECT CONSTITUTION (binding decisions of the board, follow them):\n${constitution}\n`
    : "";