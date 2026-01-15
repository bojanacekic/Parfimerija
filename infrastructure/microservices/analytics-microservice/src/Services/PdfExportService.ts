import PDFDocument from "pdfkit";
import { SalesAnalysisReportDTO } from "../Domain/DTOs/SalesAnalysisReportDTO";
import { IPdfExportService } from "../Domain/services/IPdfExportService";

export class PdfExportService implements IPdfExportService{
  async generateReportPdf(report: SalesAnalysisReportDTO): Promise<Buffer> {
    return new Promise((resolve) => {
      const doc = new PDFDocument({ margin: 40 });
      const chunks: Buffer[] = [];

      doc.on("data", (c) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));

      doc.fontSize(18).text("Izveštaj analize prodaje", { align: "center" });
      doc.moveDown();

      doc.fontSize(12).text(`ID: ${report.id}`);
      doc.text(`Naziv: ${report.nazivIzvestaja}`);
      doc.text(`Period: ${report.period}`);
      doc.text(`Kreirano: ${report.createdAt}`);
      doc.moveDown();

      doc.fontSize(12).text(`Opis: ${report.opis}`);
      doc.moveDown();

      doc.fontSize(12).text(`Ukupna prodaja: ${report.ukupnaProdaja}`);
      doc.text(`Ukupna zarada: ${report.ukupnaZarada}`);

      doc.moveDown();
      doc.fontSize(10).text("Generisano iz Analytics mikroservisa.", { align: "right" });

      doc.end();
    });
  }
}
