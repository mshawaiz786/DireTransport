import "server-only";

/**
 * DEMO ONLY. Builds a one-page PDF with plain text lines, so the "Download label /
 * invoice" buttons work before the backend exists. The backend replaces this with
 * the real label (carrier format) and the real invoice (§14 UStG, ZUGFeRD for business).
 * ASCII text only: anything else is replaced by "?".
 */
export function demoPdf(lines: { text: string; size?: number }[]): Uint8Array {
  const escape = (s: string) => s.replace(/[^\x20-\x7E]/g, "?").replace(/([\\()])/g, "\\$1");

  let y = 790;
  const content = lines
    .map(({ text, size = 12 }) => {
      const line = `BT /F1 ${size} Tf 56 ${y} Td (${escape(text)}) Tj ET`;
      y -= size + 12;
      return line;
    })
    .join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(pdf);
}
