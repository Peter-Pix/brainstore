import { useState } from "react";
import { motion } from "framer-motion";
import { Settings, Globe, Sliders, Save } from "lucide-react";
import { toast } from "sonner";
import { getT } from "@/lib/translations";
import { loadSettings } from "@/lib/SettingsContext";

export default function SettingsPage() {
  const [settings, setSettings] = useState(loadSettings());
  const t = getT(settings.language);

  const save = () => {
    localStorage.setItem("ai_generator_settings", JSON.stringify(settings));
    toast.success(t("settings_saved"));
    // Force reload so language change takes effect everywhere
    window.location.reload();
  };

  const set = (key, value) => setSettings((prev) => ({ ...prev, [key]: value }));

  const languages = [
    { code: "cs", label: t("lang_cs"), flag: "🇨🇿" },
    { code: "pl", label: t("lang_pl"), flag: "🇵🇱" },
    { code: "en", label: t("lang_en"), flag: "🇬🇧" },
  ];

  const numberFields = [
    { key: "ideaCount", label: t("idea_count"), min: 2, max: 8 },
    { key: "uspCount", label: t("usp_count"), min: 2, max: 6 },
    { key: "tacticsCount", label: t("tactics_count"), min: 2, max: 8 },
    { key: "viralCount", label: t("viral_count"), min: 2, max: 8 },
    { key: "channelsCount", label: t("channels_count"), min: 2, max: 8 },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF9] p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-10">
          <motion.div
            className="inline-block bg-black text-white px-6 py-3 border-4 border-black mb-4 -rotate-1"
            style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
            whileHover={{ rotate: 1, scale: 1.02 }}
          >
            <h1 className="text-3xl md:text-4xl font-black uppercase flex items-center gap-3">
              <Settings className="w-8 h-8" />
              {t("settings_title")}
            </h1>
          </motion.div>
        </div>

        <div className="space-y-6">
          {/* Language */}
          <motion.div
            className="border-4 border-black bg-white p-6"
            style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h2 className="text-xl font-black uppercase mb-5 flex items-center gap-2">
              <div className="bg-blue-400 p-2 border-4 border-black">
                <Globe className="w-5 h-5" />
              </div>
              {t("lang_label")}
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {languages.map(({ code, label, flag }) => (
                <motion.button
                  key={code}
                  onClick={() => set("language", code)}
                  className={`border-4 border-black font-black py-4 text-sm uppercase flex flex-col items-center gap-2
                    ${settings.language === code ? "bg-yellow-400" : "bg-white hover:bg-gray-50"}`}
                  style={{ boxShadow: settings.language === code ? "4px 4px 0px 0px rgba(0,0,0,1)" : "2px 2px 0px 0px rgba(0,0,0,1)" }}
                  whileHover={{ y: -2 }}
                  whileTap={{ y: 2, boxShadow: "0px 0px 0px 0px rgba(0,0,0,1)" }}
                >
                  <span className="text-2xl">{flag}</span>
                  {label}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Generator params */}
          <motion.div
            className="border-4 border-black bg-white p-6"
            style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-xl font-black uppercase mb-5 flex items-center gap-2">
              <div className="bg-pink-400 p-2 border-4 border-black">
                <Sliders className="w-5 h-5" />
              </div>
              {t("generator_settings")}
            </h2>
            <div className="space-y-4">
              {numberFields.map(({ key, label, min, max }) => (
                <div key={key} className="flex items-center justify-between gap-4 border-[3px] border-black p-4">
                  <label className="font-bold text-sm flex-1">{label}</label>
                  <div className="flex items-center gap-2">
                    <motion.button
                      onClick={() => set(key, Math.max(min, settings[key] - 1))}
                      className="bg-black text-white w-9 h-9 font-black text-xl flex items-center justify-center border-2 border-black"
                      whileTap={{ scale: 0.9 }}
                    >
                      -
                    </motion.button>
                    <span className="font-black text-xl w-8 text-center">{settings[key]}</span>
                    <motion.button
                      onClick={() => set(key, Math.min(max, settings[key] + 1))}
                      className="bg-black text-white w-9 h-9 font-black text-xl flex items-center justify-center border-2 border-black"
                      whileTap={{ scale: 0.9 }}
                    >
                      +
                    </motion.button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Save */}
          <motion.button
            onClick={save}
            className="w-full bg-green-400 text-black border-4 border-black font-black text-xl py-6 uppercase flex items-center justify-center gap-3"
            style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            whileHover={{ x: 2, y: 2, boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
            whileTap={{ x: 6, y: 6, boxShadow: "1px 1px 0px 0px rgba(0,0,0,1)" }}
          >
            <Save className="w-6 h-6" />
            {t("save_settings")}
          </motion.button>
        </div>
      </div>
    </div>
  );
}