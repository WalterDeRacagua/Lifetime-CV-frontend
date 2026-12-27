import { jsPDF } from 'jspdf';

export interface CvEntry {
  when: string;
  title?: string;
  text?: string;
  link?: string;
}

export interface CvDocument {
  name: string;
  headline: string;
  contact: { text: string; link?: string }[];
  sections: { title: string; text?: string; entries?: CvEntry[] }[];
}

const PAGE = { width: 210, height: 297, margin: 15, column: 37 };
const RIGHT = PAGE.width - PAGE.margin;

/** El mismo CV de la pantalla, como PDF A4 con texto real. Se usa donde el navegador no deja imprimir. */
export function cvPdf(cv: CvDocument): Blob {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  pdf.setProperties({ title: `CV ${cv.name}`, author: cv.name });
  let y = PAGE.margin;

  const font = (size: number, bold = false, soft = false) => {
    pdf.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size);
    pdf.setTextColor(soft ? 90 : 17);
  };
  const lineHeight = () => pdf.getFontSize() * 0.3528 * 1.36;
  const fit = (height: number) => {
    if (y + height <= PAGE.height - PAGE.margin) return;
    pdf.addPage();
    y = PAGE.margin + 4;
  };
  const write = (text: string, x: number, link?: string) => {
    for (const line of pdf.splitTextToSize(text, RIGHT - x) as string[]) {
      fit(lineHeight());
      if (link) pdf.textWithLink(line, x, y, { url: link });
      else pdf.text(line, x, y);
      y += lineHeight();
    }
  };

  y += 4;
  font(20, true);
  write(cv.name, PAGE.margin);
  font(11.5);
  write(cv.headline, PAGE.margin);
  const underName = y;
  y = PAGE.margin;
  font(9, false, true);
  for (const { text, link } of cv.contact) {
    const x = RIGHT - pdf.getTextWidth(text);
    if (link) pdf.textWithLink(text, x, y, { url: link });
    else pdf.text(text, x, y);
    y += 4.6;
  }
  y = Math.max(y, underName);
  pdf.setDrawColor(17).setLineWidth(0.5).line(PAGE.margin, y, RIGHT, y);
  y += 9;

  for (const section of cv.sections) {
    fit(18);
    font(12, true);
    write(section.title, PAGE.margin);
    y += 1;
    if (section.text) {
      font(10);
      write(section.text, PAGE.margin);
    }
    for (const entry of section.entries ?? []) {
      fit(12);
      font(9.5, false, true);
      const top = y;
      (pdf.splitTextToSize(entry.when, PAGE.column - 3) as string[]).forEach((line, index) =>
        pdf.text(line, PAGE.margin, top + index * lineHeight()),
      );
      const x = PAGE.margin + PAGE.column;
      if (entry.title) {
        font(10, true);
        write(entry.title, x);
      }
      if (entry.text) {
        font(10);
        write(entry.text, x);
      }
      if (entry.link) {
        font(9, false, true);
        write(entry.link.replace(/^https?:\/\//, ''), x, entry.link);
      }
      y = Math.max(y, top + lineHeight()) + 1.4;
    }
    y += 3;
  }
  return pdf.output('blob');
}
