import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

const PAGE_W = 794; // A4 width at 96 dpi
const PAGE_H = 1123; // A4 height at 96 dpi
const TOP_GAP = 40;
const BOTTOM_GAP = 52;
const USABLE = PAGE_H - TOP_GAP - BOTTOM_GAP;

const LOCALES = { cs: "cs-CZ", pl: "pl-PL", en: "en-GB" };

export const pdfDateLabel = (language) =>
  new Date().toLocaleDateString(LOCALES[language] || "cs-CZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

export const pdfFileName = (title) => {
  const slug = String(title || "projekt")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "projekt"}.pdf`;
};

const measureBlocks = (node) => {
  const nodeTop = node.getBoundingClientRect().top;
  return Array.from(node.querySelectorAll("[data-pdf-block]")).map((el) => {
    const rect = el.getBoundingClientRect();
    return { top: rect.top - nodeTop, bottom: rect.bottom - nodeTop };
  });
};

// Page breaks fall on block boundaries, so no line is ever cut in half.
const pageStarts = (blocks) => {
  const starts = [0];
  let cursor = 0;

  blocks.forEach((block) => {
    if (block.bottom - cursor <= USABLE) return;
    if (block.top - cursor > 24) {
      starts.push(block.top);
      cursor = block.top;
    }
    while (block.bottom - cursor > USABLE) {
      cursor += USABLE;
      starts.push(cursor);
    }
  });

  return starts;
};

export async function exportProjectPdf({ rootId, fileName }) {
  const node = document.getElementById(rootId);
  if (!node) throw new Error("PDF template not found");

  const starts = pageStarts(measureBlocks(node));
  const total = starts.length;
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });

  let previousY = 0;

  for (let i = 0; i < total; i++) {
    // Each page starts a little above its first block, but never before the end
    // of the previous page's content, so nothing is printed twice.
    const y =
      i === 0
        ? 0
        : Math.max(0, starts[i] - TOP_GAP, previousY + PAGE_H - BOTTOM_GAP);
    previousY = y;
    const height = Math.max(1, Math.min(PAGE_H, node.offsetHeight - y));

    const canvas = await html2canvas(node, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      logging: false,
      y,
      height,
      windowWidth: PAGE_W,
      windowHeight: node.scrollHeight,
      scrollX: 0,
      scrollY: 0,
    });

    if (i > 0) pdf.addPage();
    pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, 210, (height / PAGE_W) * 210);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(150, 150, 150);
    pdf.text("Brainstore", 14, 291);
    pdf.text(`${i + 1} / ${total}`, 196, 291, { align: "right" });
  }

  pdf.save(fileName);
}