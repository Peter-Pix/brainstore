import { createContext, useContext, useState } from "react";

const defaultSettings = {
  language: "cs",
  ideaCount: 4,
  uspCount: 3,
  tacticsCount: 5,
  viralCount: 5,
  channelsCount: 4,
};

function loadSettings() {
  try {
    const saved = localStorage.getItem("ai_generator_settings");
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export { defaultSettings, loadSettings };