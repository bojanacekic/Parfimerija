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

  useEffect(() => {
    if (!token || !id) return;

    performanceAPI
      .getReportById(token, Number(id))
      .then(setReport)
      .catch(console.error);
  }, [token, id, performanceAPI]);

  const handlePdfExport = async () => {
    if (!token || !id) return;

    const blob = await performanceAPI.exportReportPdf(token, Number(id));
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `performance-report-${id}.pdf`;
    a.click();

    window.URL.revokeObjectURL(url);
  };

  if (!report) {
    return <p>Učitavanje izveštaja...</p>;
  }

  return (
    <div style={{ padding: 24 }}>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h1>{report.nazivIzvestaja}</h1>

        <button
          onClick={() => navigate(-1)}
          className="btn btn-ghost"
        >
          Nazad
        </button>
      </div>

      <div className="card" style={{ padding: 16, marginBottom: 20 }}>
        <p><b>Algoritam:</b> {report.algoritam}</p>
        <p><b>Broj simulacija:</b> {report.brojSimulacija}</p>
        <p><b>Efikasnost:</b> {report.efikasnost}</p>
        <p><b>Prosečno vreme:</b> {report.prosecnoVreme}</p>
        <p><b>Zaključak:</b> {report.zakljucak}</p>
      </div>

      <button onClick={handlePdfExport} className="btn btn-accent">
        Izvezi PDF
      </button>
    </div>
  );
};
