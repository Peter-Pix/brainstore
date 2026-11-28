import { useState } from "react";
import { FileDown, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import ArchivePdfDocument from "@/components/archive/ArchivePdfDocument";
import { archiveFileBase, buildArchiveMarkdown, downloadText } from "@/lib/archiveExport";
import { exportProjectPdf } from "@/lib/projectPdf";

export default function ArchiveExportBar({ sessions, t, language }) {
  const [busy, setBusy] = useState(null);
  const [rendering, setRendering] = useState(false);

  const exportMarkdown = () => {
    downloadText(`${archiveFileBase()}.md`, buildArchiveMarkdown({ sessions, t, language }));
    toast.success(t("export_done"));
  };

  const exportPdf = async () => {
    setBusy("pdf");
    setRendering(true);
    try {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      await document.fonts.ready;
      await new Promise((resolve) => setTimeout(resolve, 240));
      await exportProjectPdf({
        rootId: "archive-pdf-root",
        fileName: `${archiveFileBase()}.pdf`,
        title: t("archive_title"),
      });
      toast.success(t("export_done"));
    } catch (error) {
      toast.error(t("error_generic"));
    }
    setRendering(false);
    setBusy(null);
  };

  return (
    <>
      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={exportPdf}
          disabled={Boolean(busy) || sessions.length === 0}
          className="bg-black text-white border-[3px] border-black font-black uppercase text-[10px] px-2.5 py-2 flex items-center gap-1.5 disabled:opacity-50"
        >
          {busy === "pdf" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
          {t("export_all_pdf")} ({sessions.length})
        </button>
        <button
          type="button"
          onClick={exportMarkdown}
          disabled={Boolean(busy) || sessions.length === 0}
          className="bg-white border-[3px] border-black font-black uppercase text-[10px] px-2.5 py-2 flex items-center gap-1.5 hover:bg-yellow-400 disabled:opacity-50"
        >
          <FileText className="w-3.5 h-3.5" />
          {t("export_all_md")}
        </button>
      </div>

      {rendering && (
        <div
          aria-hidden="true"
          style={{ position: "absolute", left: -12000, top: 0, width: 794, pointerEvents: "none" }}
        >
          <ArchivePdfDocument sessions={sessions} t={t} language={language} />
        </div>
      )}
    </>
  );
}