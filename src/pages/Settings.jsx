import { useState } from "react";
import { motion } from "framer-motion";
import { Settings, Globe, Sliders, Save } from "lucide-react";
import { toast } from "sonner";
import { getT } from "@/lib/translations";
import { loadSettings } from "@/lib/SettingsContext";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import GuideCard from "@/components/settings/GuideCard";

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
    <PageShell maxWidth="max-w-2xl">
      <div>
        <PageHeader
          icon={Settings}
          title={t("settings_title")}
          subtitle={t("settings_subtitle")}
        />

        <div className="space-y-4 sm:space-y-6">
          <GuideCard t={t} />

          {/* Language */}
          <motion.div
            className="border-[3px] sm:border-4 border-black bg-white p-4 sm:p-6"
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
                  className={`border-[3px] sm:border-4 border-black font-black py-3 sm:py-4 text-xs sm:text-sm uppercase flex flex-col items-center gap-1.5 sm:gap-2
                    ${settings.language === code ? "bg-yellow-400" : "bg-white hover:bg-gray-50"}`}
                  style={{ boxShadow: settings.language === code ? "4px 4px 0px 0px rgba(0,0,0,1)" : "2px 2px 0px 0px rgba(0,0,0,1)" }}
                  whileHover={{ y: -2 }}
                  whileTap={{ y: 2, boxShadow: "0px 0px 0px 0px rgba(0,0,0,1)" }}
                >
                  <span className="text-xl sm:text-2xl">{flag}</span>
                  {label}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Generator params */}
          <motion.div
            className="border-[3px] sm:border-4 border-black bg-white p-4 sm:p-6"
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
                <div key={key} className="flex items-center justify-between gap-3 border-[3px] border-black p-3 sm:p-4">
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
            className="w-full bg-green-400 text-black border-4 border-black font-black text-base sm:text-xl py-4 sm:py-6 uppercase flex items-center justify-center gap-3"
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
    </PageShell>
  );
}