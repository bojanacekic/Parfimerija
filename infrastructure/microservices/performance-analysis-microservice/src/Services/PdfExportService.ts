import PDFDocument from "pdfkit";
import { PerformanceReportDTO } from "../Domain/DTOs/PerformanceReportDTO";
import { IPdfExportService } from "../Domain/services/IPdfExportService";

export class PdfExportService implements IPdfExportService{
  // ASCII konverzija – da nema hijeroglifa
  private toAscii(text: string): string {
    return text
      .replace(/č/g, "c")
      .replace(/ć/g, "c")
      .replace(/š/g, "s")
      .replace(/ž/g, "z")
      .replace(/đ/g, "dj")
      .replace(/Č/g, "C")
      .replace(/Ć/g, "C")
      .replace(/Š/g, "S")
      .replace(/Ž/g, "Z")
      .replace(/Đ/g, "Dj");
  }

  async generateReportPdf(
    report: PerformanceReportDTO
  ): Promise<Buffer> {
    return new Promise((resolve) => {
      const doc = new PDFDocument({ margin: 40 });
      const chunks: Buffer[] = [];

      doc.on("data", (c) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));

     
      doc.fontSize(18).text(
        this.toAscii("Izvestaj analize performansi"),
        { align: "center" }
      );
      doc.moveDown();

     
      doc.fontSize(12).text(this.toAscii(`ID: ${report.id}`));
      doc.text(this.toAscii(`Naziv: ${report.nazivIzvestaja}`));
      doc.text(this.toAscii(`Algoritam: ${report.algoritam}`));
      doc.text(this.toAscii(`Kreirano: ${report.createdAt}`));
      doc.moveDown();

     
      doc.fontSize(14).text(
        this.toAscii("Rezultati simulacije")
      );
      doc.moveDown(0.5);

      doc.fontSize(12).text(
        this.toAscii(`Broj simulacija: ${report.brojSimulacija}`)
      );
      doc.text(
        this.toAscii(`Prosecno vreme: ${report.prosecnoVreme}s`)
      );
      doc.text(
        this.toAscii(
          `Maksimalno ambalaza po slanju: ${report.maksimalnoAmbalaža}`
        )
      );
      doc.text(
        this.toAscii(`Efikasnost: ${report.efikasnost}%`)
      );
      doc.moveDown();

    
      if (report.zakljucak) {
        doc.fontSize(14).text(this.toAscii("Zakljucak"));
        doc.moveDown(0.5);
        doc.fontSize(12).text(
          this.toAscii(report.zakljucak)
        );
        doc.moveDown();
      }

   
      doc.moveDown();
      doc.fontSize(10).text(
        this.toAscii(
          "Generisano iz Performance Analysis mikroservisa."
        ),
        { align: "right" }
      );

      doc.end();
    });
  }
}
