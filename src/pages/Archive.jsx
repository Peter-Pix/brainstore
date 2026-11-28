import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Archive, Download, Trash2, Edit3, CheckCircle, X, ChevronDown, Search } from "lucide-react";
import { toast } from "sonner";
import { getT } from "@/lib/translations";
import { loadSettings } from "@/lib/SettingsContext";
import ResearchPanel from "@/components/ideas/ResearchPanel";
import { VERDICT_STYLES, verdictLabel, hasResearch } from "@/lib/research";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";

export default function ArchivePage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [openResearch, setOpenResearch] = useState({});
  const [query, setQuery] = useState("");
  const language = loadSettings().language;
  const t = getT(language);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    setLoading(true);
    const data = await base44.entities.IdeaSession.list("-created_date", 50);
    setSessions(data);
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t("confirm_delete"))) return;
    await base44.entities.IdeaSession.delete(id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
    toast.success(t("delete_success"));
  };

  const startEdit = (session) => {
    setEditingId(session.id);
    setEditData({
      idea_title: session.idea_title || "",
      idea_description: session.idea_description || "",
      target_audience: session.target_audience || "",
      monetization: session.monetization || "",
      final_prompt: session.final_prompt || "",
    });
  };

  const saveEdit = async () => {
    await base44.entities.IdeaSession.update(editingId, editData);
    setSessions((prev) => prev.map((s) => s.id === editingId ? { ...s, ...editData } : s));
    setEditingId(null);
    toast.success(t("save_success"));
  };

  const exportTxt = (session) => {
    const content = [
      `=== ${session.idea_title} ===`,
      ``,
      `[${t("field_desc")}]`,
      session.idea_description || "-",
      ``,
      `[${t("field_audience")}]`,
      session.target_audience || "-",
      ``,
      `[${t("field_monetization")}]`,
      session.monetization || "-",
      ``,
      `[${t("res_competition")}]`,
      session.competition || "-",
      ``,
      `[${t("res_gap")}]`,
      session.market_gap || "-",
      ``,
      `[${t("res_price")}]`,
      session.price_level || "-",
      ``,
      `[${t("res_buyer")}]`,
      session.ideal_buyer || "-",
      ``,
      `[${t("res_time")}]`,
      session.time_to_first_sale || "-",
      ``,
      `[${t("res_verdict")}]`,
      [verdictLabel(t, session.verdict), session.verdict_reason].filter(Boolean).join(": ") || "-",
      ``,
      `[${t("field_prompt")}]`,
      session.final_prompt || t("no_prompt"),
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${session.idea_title?.replace(/\s+/g, "_") || "session"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const statusColor = (s) => ({
    completed: "bg-green-400",
    marketing: "bg-blue-400",
    idea: "bg-yellow-400",
  }[s] || "bg-white");

  const statusLabel = (s) => ({
    completed: t("session_status_completed"),
    marketing: t("session_status_marketing"),
    idea: t("session_status_idea"),
  }[s] || s);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? sessions.filter(
        (s) =>
          (s.idea_title || "").toLowerCase().includes(normalizedQuery) ||
          (s.idea_description || "").toLowerCase().includes(normalizedQuery)
      )
    : sessions;

  return (
    <PageShell maxWidth="max-w-4xl">
      <div>
        <PageHeader
          icon={Archive}
          title={t("archive_title")}
          subtitle={t("archive_subtitle")}
          rotate="1"
        />

        {!loading && sessions.length > 0 && (
          <div className="mb-6">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("archive_search")}
                aria-label={t("archive_search")}
                className="w-full border-4 border-black bg-white font-bold pl-12 pr-14 py-3 focus:outline-none shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] focus:shadow-[6px_6px_0px_0px_#facc15]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={t("archive_search_clear")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-black text-white border-2 border-black p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {query && (
              <p className="font-black text-xs uppercase mt-2 text-black/50">
                {filtered.length} / {sessions.length}
              </p>
            )}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <motion.div
              className="bg-yellow-400 border-4 border-black p-8"
              style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
              animate={{ rotate: [0, -3, 3, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <div className="w-10 h-10 border-4 border-black border-t-transparent rounded-full animate-spin" />
            </motion.div>
          </div>
        ) : sessions.length === 0 ? (
          <motion.div
            className="border-4 border-black bg-white p-12 text-center -rotate-1"
            style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Archive className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <h2 className="text-2xl font-black uppercase mb-2">{t("archive_empty")}</h2>
            <p className="font-bold text-black/60">{t("archive_empty_sub")}</p>
          </motion.div>
        ) : filtered.length === 0 ? (
          <motion.div
            className="border-4 border-black bg-white p-12 text-center rotate-1"
            style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Search className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <h2 className="text-2xl font-black uppercase mb-2">{t("archive_no_results")}</h2>
            <p className="font-bold text-black/60 mb-6">{t("archive_no_results_sub")}</p>
            <button
              onClick={() => setQuery("")}
              className="bg-yellow-400 border-4 border-black font-black uppercase px-6 py-3"
              style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
            >
              {t("archive_search_clear")}
            </button>
          </motion.div>
        ) : (
          <div className="space-y-6">
            <AnimatePresence>
              {filtered.map((session, i) => (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -40, scale: 0.95 }}
                  transition={{ delay: i * 0.06 }}
                  className="border-4 border-black bg-white"
                  style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
                >
                  {/* Card header */}
                  <div className="flex items-start justify-between gap-3 p-5 border-b-4 border-black flex-wrap">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className={`${statusColor(session.status)} border-4 border-black font-black text-xs px-3 py-1 uppercase`}>
                        {statusLabel(session.status)}
                      </span>
                      <h2 className="text-xl font-black uppercase">{session.idea_title}</h2>
                      {session.verdict && (
                        <span className={`${VERDICT_STYLES[session.verdict] || "bg-white"} border-4 border-black font-black text-xs px-3 py-1 uppercase`}>
                          {verdictLabel(t, session.verdict)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-black/50 flex-shrink-0 self-center">
                      {new Date(session.created_date).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Editing mode */}
                  {editingId === session.id ? (
                    <div className="p-5 space-y-4">
                      {[
                        { key: "idea_title", label: t("field_title") },
                        { key: "idea_description", label: t("field_desc") },
                        { key: "target_audience", label: t("field_audience") },
                        { key: "monetization", label: t("field_monetization") },
                      ].map(({ key, label }) => (
                        <div key={key}>
                          <label className="font-black text-sm uppercase block mb-1">{label}</label>
                          <textarea
                            className="w-full border-4 border-black p-3 font-bold text-sm focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15] min-h-[60px] resize-y"
                            value={editData[key]}
                            onChange={(e) => setEditData((prev) => ({ ...prev, [key]: e.target.value }))}
                          />
                        </div>
                      ))}
                      <div>
                        <label className="font-black text-sm uppercase block mb-1">{t("field_prompt")}</label>
                        <textarea
                          className="w-full border-4 border-black p-3 font-bold text-sm focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15] min-h-[120px] resize-y"
                          value={editData.final_prompt}
                          onChange={(e) => setEditData((prev) => ({ ...prev, final_prompt: e.target.value }))}
                        />
                      </div>
                      <div className="flex gap-3 flex-wrap">
                        <motion.button
                          onClick={saveEdit}
                          className="bg-green-400 border-4 border-black font-black uppercase px-6 py-3 flex items-center gap-2"
                          style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
                          whileHover={{ x: 2, y: 2, boxShadow: "2px 2px 0px 0px rgba(0,0,0,1)" }}
                          whileTap={{ x: 4, y: 4, boxShadow: "0px 0px 0px 0px rgba(0,0,0,1)" }}
                        >
                          <CheckCircle className="w-4 h-4" /> {t("save")}
                        </motion.button>
                        <motion.button
                          onClick={() => setEditingId(null)}
                          className="bg-white border-4 border-black font-black uppercase px-6 py-3 flex items-center gap-2"
                          style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
                          whileHover={{ x: 2, y: 2, boxShadow: "2px 2px 0px 0px rgba(0,0,0,1)" }}
                          whileTap={{ x: 4, y: 4, boxShadow: "0px 0px 0px 0px rgba(0,0,0,1)" }}
                        >
                          <X className="w-4 h-4" /> {t("cancel")}
                        </motion.button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 space-y-3">
                      {session.idea_description && (
                        <p className="font-bold text-black/80 text-sm">{session.idea_description}</p>
                      )}
                      <div className="grid sm:grid-cols-2 gap-3">
                        {session.target_audience && (
                          <div className="bg-white border-[3px] border-black p-3">
                            <span className="bg-yellow-400 border-2 border-black font-black text-[10px] uppercase px-1.5 py-0.5 inline-block mb-1">
                              {t("field_audience")}
                            </span>
                            <p className="font-bold text-sm">{session.target_audience}</p>
                          </div>
                        )}
                        {session.monetization && (
                          <div className="bg-white border-[3px] border-black p-3">
                            <span className="bg-pink-400 border-2 border-black font-black text-[10px] uppercase px-1.5 py-0.5 inline-block mb-1">
                              {t("field_monetization")}
                            </span>
                            <p className="font-bold text-sm">{session.monetization}</p>
                          </div>
                        )}
                      </div>

                      {(hasResearch(session) || session.verdict_reason) && (
                        <div>
                          <motion.button
                            onClick={() => setOpenResearch((prev) => ({ ...prev, [session.id]: !prev[session.id] }))}
                            className="w-full bg-white border-[3px] border-black font-black uppercase text-xs py-2 px-3 flex items-center justify-between gap-2"
                            whileHover={{ x: 3 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <span className="flex items-center gap-2">
                              <Search className="w-4 h-4" /> {t("research_toggle")}
                            </span>
                            <motion.span animate={{ rotate: openResearch[session.id] ? 180 : 0 }} transition={{ duration: 0.2 }}>
                              <ChevronDown className="w-4 h-4" />
                            </motion.span>
                          </motion.button>
                          <AnimatePresence>
                            {openResearch[session.id] && <ResearchPanel research={session} t={t} />}
                          </AnimatePresence>
                        </div>
                      )}

                      {session.final_prompt && (
                        <div className="bg-gray-50 border-[3px] border-black p-4 max-h-[100px] overflow-hidden relative">
                          <p className="font-bold text-xs leading-relaxed text-black/70 line-clamp-3">{session.final_prompt}</p>
                          <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-gray-50 to-transparent" />
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-3 flex-wrap pt-2">
                        {session.final_prompt && (
                          <motion.button
                            onClick={() => exportTxt(session)}
                            className="bg-blue-400 border-4 border-black font-black uppercase px-4 py-2 text-sm flex items-center gap-2"
                            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
                            whileHover={{ x: 2, y: 2, boxShadow: "2px 2px 0px 0px rgba(0,0,0,1)" }}
                            whileTap={{ x: 4, y: 4, boxShadow: "0px 0px 0px 0px rgba(0,0,0,1)" }}
                          >
                            <Download className="w-4 h-4" /> {t("export_txt")}
                          </motion.button>
                        )}
                        <motion.button
                          onClick={() => startEdit(session)}
                          className="bg-yellow-400 border-4 border-black font-black uppercase px-4 py-2 text-sm flex items-center gap-2"
                          style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
                          whileHover={{ x: 2, y: 2, boxShadow: "2px 2px 0px 0px rgba(0,0,0,1)" }}
                          whileTap={{ x: 4, y: 4, boxShadow: "0px 0px 0px 0px rgba(0,0,0,1)" }}
                        >
                          <Edit3 className="w-4 h-4" /> {t("edit")}
                        </motion.button>
                        <motion.button
                          onClick={() => handleDelete(session.id)}
                          className="bg-red-400 border-4 border-black font-black uppercase px-4 py-2 text-sm flex items-center gap-2"
                          style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
                          whileHover={{ x: 2, y: 2, boxShadow: "2px 2px 0px 0px rgba(0,0,0,1)" }}
                          whileTap={{ x: 4, y: 4, boxShadow: "0px 0px 0px 0px rgba(0,0,0,1)" }}
                        >
                          <Trash2 className="w-4 h-4" /> {t("delete")}
                        </motion.button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </PageShell>
  );
}