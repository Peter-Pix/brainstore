import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Archive, Download, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { getT } from "@/lib/translations";
import { loadSettings } from "@/lib/SettingsContext";
import { verdictLabel } from "@/lib/research";
import { defaultFilters, matchesFilters, sortSessions } from "@/lib/archive";
import ArchiveCard from "@/components/archive/ArchiveCard";
import ArchiveFilters from "@/components/archive/ArchiveFilters";
import InvestorPanel from "@/components/archive/InvestorPanel";
import ArchiveExportBar from "@/components/archive/ArchiveExportBar";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";

export default function ArchivePage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(defaultFilters);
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

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await base44.entities.IdeaSession.delete(deleteTarget.id);
    setSessions((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success(t("delete_success"));
  };

  const toggleSelectAll = () => {
    const allSelected =
      filtered.length > 0 && filtered.every((s) => selectedIds.includes(s.id));
    setSelectedIds(allSelected ? [] : filtered.map((s) => s.id));
  };

  const exportSelected = () => {
    const chosen = sessions.filter((s) => selectedIds.includes(s.id) && s.final_prompt);
    if (chosen.length === 0) {
      toast.error(t("bulk_no_prompts"));
      return;
    }
    const content = chosen
      .map((s) => `=== ${s.idea_title} ===\n\n${s.final_prompt}`)
      .join("\n\n\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prompty_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const bulkDelete = async () => {
    if (selectedIds.length === 0) return;
    await base44.entities.IdeaSession.deleteMany({ id: { $in: selectedIds } });
    setSessions((prev) => prev.filter((s) => !selectedIds.includes(s.id)));
    setSelectedIds([]);
    toast.success(t("delete_success"));
  };

  const applyScores = (updated) => {
    setSessions((prev) =>
      prev.map((session) => {
        const hit = updated.find((item) => item.id === session.id);
        return hit ? { ...session, scores: hit.scores } : session;
      })
    );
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

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = sessions.filter((session) => {
    const matchesQuery =
      !normalizedQuery ||
      (session.idea_title || "").toLowerCase().includes(normalizedQuery) ||
      (session.idea_description || "").toLowerCase().includes(normalizedQuery);
    return matchesQuery && matchesFilters(session, filters);
  });
  const sorted = sortSessions(filtered, filters.sort);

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
                className="w-full border-[3px] sm:border-4 border-black bg-white font-bold pl-11 pr-12 py-2.5 sm:py-3 focus:outline-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] focus:shadow-[4px_4px_0px_0px_#facc15] sm:focus:shadow-[6px_6px_0px_0px_#facc15]"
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
          </div>
        )}

        {!loading && sessions.length > 0 && (
          <ArchiveFilters
            t={t}
            filters={filters}
            setFilters={setFilters}
            shown={filtered.length}
            total={sessions.length}
          />
        )}

        {!loading && sorted.length > 0 && (
          <InvestorPanel sessions={sorted} t={t} language={language} onRescored={applyScores} />
        )}

        {!loading && sessions.length > 0 && (
          <div className="mb-3 flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={toggleSelectAll}
              className="bg-white border-[3px] border-black font-black uppercase text-[11px] px-3 py-2 hover:bg-yellow-400"
            >
              {filtered.length > 0 && filtered.every((s) => selectedIds.includes(s.id))
                ? t("bulk_clear")
                : t("bulk_select_all")}
            </button>
            <div className="ml-auto">
              <ArchiveExportBar sessions={sorted} t={t} language={language} />
            </div>
          </div>
        )}

        {!loading && sessions.length > 0 && selectedIds.length > 0 && (
          <div className="mb-4 flex items-center gap-2 flex-wrap">
            <span className="font-black text-[11px] uppercase text-black/60">
              {selectedIds.length} {t("bulk_selected")}
            </span>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={exportSelected}
                className="bg-blue-400 border-[3px] border-black font-black uppercase text-[11px] px-3 py-2 flex items-center gap-1.5 hover:bg-blue-300"
              >
                <Download className="w-3.5 h-3.5" /> {t("bulk_export")} ({selectedIds.length})
              </button>
              <button
                type="button"
                onClick={() => setBulkDeleteOpen(true)}
                className="bg-red-400 border-[3px] border-black font-black uppercase text-[11px] px-3 py-2 flex items-center gap-1.5 hover:bg-red-300"
              >
                <Trash2 className="w-3.5 h-3.5" /> {t("delete")} ({selectedIds.length})
              </button>
            </div>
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
              onClick={() => {
                setQuery("");
                setFilters(defaultFilters);
              }}
              className="bg-yellow-400 border-4 border-black font-black uppercase px-6 py-3"
              style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
            >
              {t("archive_search_clear")}
            </button>
          </motion.div>
        ) : (
          <div className="grid gap-4 sm:gap-6 sm:grid-cols-2">
            <AnimatePresence initial={false}>
              {sorted.map((session, i) => (
                <ArchiveCard
                  key={session.id}
                  session={session}
                  index={i}
                  t={t}
                  language={language}
                  selected={selectedIds.includes(session.id)}
                  onToggleSelect={() =>
                    setSelectedIds((prev) =>
                      prev.includes(session.id)
                        ? prev.filter((id) => id !== session.id)
                        : [...prev, session.id]
                    )
                  }
                  isEditing={editingId === session.id}
                  editData={editData}
                  setEditData={setEditData}
                  onStartEdit={() => startEdit(session)}
                  onSaveEdit={saveEdit}
                  onCancelEdit={() => setEditingId(null)}
                  onDelete={() => setDeleteTarget(session)}
                  onExport={() => exportTxt(session)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("confirm_delete_title")}
        description={t("confirm_delete")}
        confirmLabel={t("delete")}
        cancelLabel={t("cancel")}
        onConfirm={confirmDelete}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title={t("bulk_confirm_delete")}
        description={t("bulk_confirm_delete_sub")}
        confirmLabel={t("delete")}
        cancelLabel={t("cancel")}
        onConfirm={bulkDelete}
      />
    </PageShell>
  );
}