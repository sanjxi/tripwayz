"use client";

import { Button } from "@/components/ui/button";
import { jsPDF } from "jspdf";

type Line = { day: number; text: string };

export function PdfExportButton({
  title,
  lines,
}: {
  title: string;
  lines: Line[];
}) {
  function exportPdf() {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(title, 14, 20);
    doc.setFontSize(11);
    let y = 32;
    for (const l of lines) {
      const chunk = `Day ${l.day + 1}: ${l.text}`;
      const split = doc.splitTextToSize(chunk, 180);
      doc.text(split, 14, y);
      y += 8 * split.length;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    }
    doc.save(`${title.replace(/\s+/g, "-").slice(0, 40)}.pdf`);
  }

  return (
    <Button type="button" variant="outline" onClick={exportPdf}>
      Download PDF
    </Button>
  );
}
