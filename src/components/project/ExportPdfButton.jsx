import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import ProjectPdfDocument from "@/components/project/pdf/ProjectPdfDocument";
import { exportProjectPdf, pdfFileName } from "@/lib/projectPdf";

export default function ExportPdfButton({ session, t, language }) {
  const [busy, setBusy] = useState(false);
  const [variants, setVariants] = useState([]);

  const run = async () => {
    setBusy(true);
    try {
      const page = await base44.entities.SalesVariant.filter(
        { session_id: session.id },
        { sort: "created_date", limit: 50 }
      );
      setVariants(page.items || []);
      await new Promise((resolve) => setTimeout(resolve, 180));
      await exportProjectPdf({
        rootId: "project-pdf-root",
        fileName: pdfFileName(session.idea_title),
      });
      toast.success(t("pdf_done"));
    } catch (error) {
      toast.error(t("error_generic"));
    }
    setBusy(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className="inline-flex items-center gap-2 border-4 border-black bg-black text-white font-black uppercase text-xs px-4 py-2 disabled:opacity-60"
        style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
        {busy ? t("pdf_exporting") : t("pdf_export")}
      </button>

      {busy && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: -12000,
            top: 0,
            width: 794,
            pointerEvents: "none",
          }}
        >
          <ProjectPdfDocument session={session} variants={variants} t={t} language={language} />
        </div>
      )}
    </>
  );
}