import { jsPDF } from 'jspdf';
import type { TutorialStep } from './steps.js';

const BRAND = { r: 124, g: 92, b: 255 };
const SECONDARY = { r: 61, g: 217, b: 201 };

/**
 * Compose a branded multi-page PDF Quick-Start Guide from the tutorial steps.
 * Each step gets its own page with a step number badge, title, body, and a tip.
 */
export function exportTutorialPdf(steps: TutorialStep[]): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 56;

  drawCover(doc, pageW, pageH);
  steps.forEach((step, i) => {
    doc.addPage();
    drawHeader(doc, pageW, marginX, i + 1, steps.length);
    drawStep(doc, step, i + 1, marginX, pageW);
    drawFooter(doc, pageW, pageH, marginX, i + 2, steps.length + 1);
  });

  doc.save('aistorage-quick-start.pdf');
}

function drawCover(doc: jsPDF, pageW: number, pageH: number) {
  doc.setFillColor(13, 9, 36);
  doc.rect(0, 0, pageW, pageH, 'F');
  doc.setFillColor(BRAND.r, BRAND.g, BRAND.b);
  doc.circle(pageW - 60, 80, 60, 'F');
  doc.setFillColor(SECONDARY.r, SECONDARY.g, SECONDARY.b);
  doc.circle(40, pageH - 60, 70, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(36);
  doc.text('AIStorage', 56, 200);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(200, 192, 240);
  doc.text('Singapore \u00b7 Malaysia', 56, 224);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(48);
  const titleLines = doc.splitTextToSize('Quick-Start Guide', pageW - 112);
  doc.text(titleLines, 56, 320);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(200, 192, 240);
  const sub = doc.splitTextToSize(
    'Effortless storage powered by an AI concierge, automated measurement, an EV-only fleet, and a cheapest-price commitment with credit-back on every saving.',
    pageW - 112,
  );
  doc.text(sub, 56, 380);

  doc.setFontSize(11);
  doc.setTextColor(150, 142, 200);
  doc.text(`Generated ${new Date().toLocaleString()}`, 56, pageH - 64);
}

function drawHeader(doc: jsPDF, pageW: number, marginX: number, stepNum: number, total: number) {
  doc.setFillColor(247, 245, 254);
  doc.rect(0, 0, pageW, 64, 'F');
  doc.setTextColor(BRAND.r, BRAND.g, BRAND.b);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('AIStorage  \u00b7  Quick-Start Guide', marginX, 38);
  doc.setTextColor(120, 110, 160);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Step ${stepNum} of ${total}`, pageW - marginX, 38, { align: 'right' });
}

function drawStep(doc: jsPDF, step: TutorialStep, stepNum: number, marginX: number, pageW: number) {
  const contentW = pageW - marginX * 2;

  doc.setFillColor(BRAND.r, BRAND.g, BRAND.b);
  doc.roundedRect(marginX, 110, 56, 56, 12, 12, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.text(String(stepNum), marginX + 28, 150, { align: 'center' });

  doc.setTextColor(26, 23, 54);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  const titleLines = doc.splitTextToSize(step.title, contentW - 80);
  doc.text(titleLines, marginX + 80, 138);

  doc.setTextColor(90, 84, 125);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  const bodyLines = doc.splitTextToSize(step.body, contentW);
  doc.text(bodyLines, marginX, 210);

  if (step.hint) {
    const startY = 210 + bodyLines.length * 16 + 24;
    doc.setFillColor(244, 240, 255);
    const hintLines = doc.splitTextToSize(`Tip — ${step.hint}`, contentW - 24);
    const boxH = 24 + hintLines.length * 16;
    doc.roundedRect(marginX, startY, contentW, boxH, 8, 8, 'F');
    doc.setDrawColor(BRAND.r, BRAND.g, BRAND.b);
    doc.setLineWidth(2);
    doc.line(marginX, startY, marginX, startY + boxH);
    doc.setTextColor(60, 50, 110);
    doc.setFontSize(11);
    doc.text(hintLines, marginX + 14, startY + 18);
  }

  if (step.target || step.route) {
    const y = 700;
    doc.setDrawColor(220, 212, 245);
    doc.line(marginX, y, pageW - marginX, y);
    doc.setTextColor(150, 142, 200);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    if (step.route) doc.text(`Page: ${step.route}`, marginX, y + 18);
    if (step.target) doc.text(`Target: ${step.target}`, marginX, y + 34);
  }
}

function drawFooter(doc: jsPDF, pageW: number, pageH: number, marginX: number, page: number, totalPages: number) {
  doc.setTextColor(170, 162, 210);
  doc.setFontSize(9);
  doc.text('AIStorage \u00b7 effortless storage, AI-managed', marginX, pageH - 28);
  doc.text(`${page} / ${totalPages}`, pageW - marginX, pageH - 28, { align: 'right' });
}
