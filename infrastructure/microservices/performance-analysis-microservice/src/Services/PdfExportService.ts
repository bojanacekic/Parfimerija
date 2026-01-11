import PDFDocument from "pdfkit";
import { PerformanceReportDTO } from "../Domain/DTOs/PerformanceDTOs";

export class PdfExportService {
  async generateReportPdf(report: PerformanceReportDTO): Promise<Buffer> {
    return new Promise((resolve) => {
      const doc = new PDFDocument({ margin: 40 });
      const chunks: Buffer[] = [];

      doc.on("data", (c) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));

      // Naslov
      doc.fontSize(18).text("Izveštaj analize performansi", { align: "center" });
      doc.moveDown();

      // Osnovni podaci
      doc.fontSize(12).text(`ID: ${report.id}`);
      doc.text(`Naziv: ${report.nazivIzvestaja}`);
      doc.text(`Algoritam: ${report.algoritam}`);
      doc.text(`Kreirano: ${report.createdAt}`);
      doc.moveDown();

      // Detalji simulacije
      doc.fontSize(14).text("Rezultati simulacije:", { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(12).text(`Broj simulacija: ${report.brojSimulacija}`);
      doc.text(`Prosečno vreme: ${report.prosecnoVreme}s`);
      doc.text(`Maksimalno ambalaza po slanju: ${report.maksimalnoAmbalaža}`);
      doc.text(`Efikasnost: ${report.efikasnost}%`);
      doc.moveDown();

      // Zaključak
      if (report.zakljucak) {
        doc.fontSize(14).text("Zaključak:", { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(12).text(report.zakljucak);
        doc.moveDown();
      }

      // Opis
      if (report.opis) {
        doc.fontSize(14).text("Opis:", { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(12).text(report.opis);
        doc.moveDown();
      }

      // Footer
      doc.moveDown();
      doc.fontSize(10).text("Generisano iz Performance Analysis mikroservisa.", { 
        align: "right" 
      });

      doc.end();
    });
  }
}