import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

const PAGE_W = 794; // A4 width at 96 dpi
const PAGE_H = 1123; // A4 height at 96 dpi
const TOP = 66; // room for the running header on every page
const BOTTOM = 76; // room for the footer
const SCALE = 2;
const SIDE = 48;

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
    return {
      top: Math.floor(rect.top - nodeTop),
      bottom: Math.ceil(rect.bottom - nodeTop),
      heading: el.hasAttribute("data-pdf-heading"),
      pageBreakBefore: el.hasAttribute("data-pdf-break-before"),
    };
  });
};

// Every page is filled with whole blocks only, so no line is ever cut in half.
// A heading is never left alone at the bottom of a page.
// Explicit section page-breaks give each page a balanced, intentional purpose.
const planPages = (blocks) => {
  const pages = [];
  let i = 0;
  while (i < blocks.length) {
    const first = pages.length === 0;
    const start = first ? 0 : blocks[i].top;
    const limit = PAGE_H - BOTTOM - TOP;
    let j = i;
    while (j < blocks.length) {
      if (j > i && blocks[j].pageBreakBefore) break;
      if (blocks[j].bottom - start > limit) break;
      j++;
    }
    if (j === i) j = i + 1;
    while (j < blocks.length && j - 1 > i && blocks[j - 1].heading) j--;
    pages.push({ start, end: blocks[j - 1].bottom + 10, first });
    i = j;
  }
  return pages;
};

const drawHeaderFooter = (ctx, { brand, meta, footer }, index) => {
  ctx.fillStyle = "#6b6a64";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${10 * SCALE}px Inter, system-ui, sans-serif`;
  ctx.textAlign = "left";
  ctx.fillText(brand, SIDE * SCALE, 30 * SCALE);
  ctx.textAlign = "right";
  ctx.fillText(meta, (PAGE_W - SIDE) * SCALE, 30 * SCALE);
  ctx.fillStyle = "#e6e4df";
  ctx.fillRect(SIDE * SCALE, 46 * SCALE, (PAGE_W - SIDE * 2) * SCALE, 1.5 * SCALE);

  ctx.fillStyle = "#6b6a64";
  ctx.font = `400 ${10 * SCALE}px Inter, system-ui, sans-serif`;
  ctx.textAlign = "left";
  ctx.fillText(footer, SIDE * SCALE, (PAGE_H - 38) * SCALE);
  ctx.textAlign = "right";
  ctx.fillText(String(index), (PAGE_W - SIDE) * SCALE, (PAGE_H - 38) * SCALE);
};

export async function exportProjectPdf({ rootId, fileName, title }) {
  const node = document.getElementById(rootId);
  if (!node) throw new Error("PDF template not found");

  const pages = planPages(measureBlocks(node));
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });

  for (let i = 0; i < pages.length; i++) {
    const { start, end, first } = pages[i];
    const height = Math.max(1, end - start);

    const slice = await html2canvas(node, {
      scale: SCALE,
      backgroundColor: "#fbfaf8",
      useCORS: true,
      logging: false,
      y: start,
      height,
      windowWidth: PAGE_W,
      windowHeight: node.scrollHeight,
      scrollX: 0,
      scrollY: 0,
    });

    const page = document.createElement("canvas");
    page.width = PAGE_W * SCALE;
    page.height = PAGE_H * SCALE;
    const ctx = page.getContext("2d");
    ctx.fillStyle = "#fbfaf8";
    ctx.fillRect(0, 0, page.width, page.height);
    ctx.drawImage(slice, 0, TOP * SCALE);
    drawHeaderFooter(
      ctx,
      {
        brand: node.dataset.pdfBrand || "BRAINSTORE",
        meta: node.dataset.pdfMeta || "",
        footer: node.dataset.pdfFooter || title || "",
      },
      i + 1
    );

    if (i > 0) pdf.addPage();
    pdf.addImage(page.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, 210, 297);
  }

  pdf.save(fileName);
}