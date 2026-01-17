import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { IPerformanceAPI } from "../api/performance/IPerformanceAPI";
import { PerformanceReportDTO } from "../models/performance/PerformanceReportDTO";
import { useAuth } from "../hooks/useAuthHook";

type Props = {
  performanceAPI: IPerformanceAPI;
};

export const PerformanceReportPage: React.FC<Props> = ({ performanceAPI }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [report, setReport] = useState<PerformanceReportDTO | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!token || !id) return;

    performanceAPI
      .getReportById(token, Number(id))
      .then(setReport)
      .catch(console.error);
  }, [token, id, performanceAPI]);

  const handlePdfExport = async () => {
    if (!token || !id) return;

    setExporting(true);
    try {
      const blob = await performanceAPI.exportReportPdf(token, Number(id));
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `performance-report-${id}.pdf`;
      a.click();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Greška pri exportu:", error);
      alert("Greška pri exportu PDF-a");
    } finally {
      setExporting(false);
    }
  };

  if (!report) {
    return (
      <div style={{ padding: 30 }}>
        <div className="loading-container">
          <div className="spinner"></div>
          <div style={{ marginTop: 12, color: "var(--win11-text-secondary)" }}>
            Učitavanje izveštaja...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 30 }}>
      {/* HEADER */}
      <div className="analytics-header">
        <div className="analytics-header-info">
          <h1>{report.nazivIzvestaja}</h1>
          <div className="analytics-subtitle">
            Detaljan prikaz rezultata simulacije
          </div>
        </div>

        <div className="analytics-header-actions">
          <button
            className="btn btn-accent"
            onClick={handlePdfExport}
            disabled={exporting}
          >
            {exporting ? (
              <>
                <span className="spinner-small"></span>
                Exportovanje...
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M13 7V13H3V7M11 4L8 1L5 4M8 1V10"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Izvezi PDF
              </>
            )}
          </button>

          <button className="btn btn-standard" onClick={() => navigate(-1)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M10 13L5 8L10 3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Nazad
          </button>
        </div>
      </div>

      {/* REPORT DETAILS */}
      <div className="performance-report-details-card">
        <div className="performance-report-details-header">
          <div className="performance-report-details-title">
            Informacije o izveštaju
          </div>
        </div>

        <div className="performance-report-details-grid">
          <div className="performance-detail-item">
            <div className="performance-detail-label">Algoritam</div>
            <div className="performance-detail-value">{report.algoritam}</div>
          </div>

          <div className="performance-detail-item">
            <div className="performance-detail-label">Broj simulacija</div>
            <div className="performance-detail-value">{report.brojSimulacija}</div>
          </div>

          <div className="performance-detail-item">
            <div className="performance-detail-label">Efikasnost</div>
            <div className="performance-detail-value highlight">{report.efikasnost}</div>
          </div>

          <div className="performance-detail-item">
            <div className="performance-detail-label">Prosečno vreme</div>
            <div className="performance-detail-value">{report.prosecnoVreme}</div>
          </div>

          {report.maksimalnoAmbalaža && (
            <div className="performance-detail-item">
              <div className="performance-detail-label">Maksimalno ambalaža</div>
              <div className="performance-detail-value">{report.maksimalnoAmbalaža}</div>
            </div>
          )}
        </div>

        <div className="performance-conclusion">
          <div className="performance-conclusion-label">Zaključak analize</div>
          <div className="performance-conclusion-text">{report.zakljucak}</div>
        </div>
      </div>
    </div>
  );
};