import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IPerformanceAPI } from "../api/performance/IPerformanceAPI";
import { RunSimulationDTO } from "../models/performance/RunSimulationDTO";
import { SimulationResultDTO } from "../models/performance/SimulationResultDTO";
import { PerformanceReportDTO } from "../models/performance/PerformanceReportDTO";
import { useAuth } from "../hooks/useAuthHook";
import { SimulationChart } from "../components/performance/SimulationChart";

type Props = {
  performanceAPI: IPerformanceAPI;
};

export const PerformancePage: React.FC<Props> = ({ performanceAPI }) => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [algoritam, setAlgoritam] = useState<
    "distribucioni_centar" | "magacinski_centar"
  >("distribucioni_centar");

  const [brojSimulacija, setBrojSimulacija] = useState<number>(10);
  const [brojAmbalaža, setBrojAmbalaža] = useState<number>(100);

  const [result, setResult] = useState<SimulationResultDTO | null>(null);
  const [reports, setReports] = useState<PerformanceReportDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!token) return;

    performanceAPI
      .getReports(token)
      .then(setReports)
      .catch(() => {});
  }, [token, performanceAPI]);

  const handleSimulate = async () => {
    if (!token) return;

    const dto: RunSimulationDTO = {
      algoritam,
      brojSimulacija,
      brojAmbalaža,
    };

    setLoading(true);
    try {
      const res = await performanceAPI.simulate(token, dto);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveReport = async () => {
    if (!token || !result) return;

    await performanceAPI.createReport(token, {
      nazivIzvestaja: `Izveštaj ${new Date().toLocaleString()}`,
      algoritam: result.algoritam,
      brojSimulacija: result.brojSimulacija,
      prosecnoVreme: result.prosecnoVreme,
      maksimalnoAmbalaža: result.maksimalnoAmbalaža,
      efikasnost: result.efikasnost,
      zakljucak: result.zakljucak,
    });

    const updated = await performanceAPI.getReports(token);
    setReports(updated);
  };

  return (
    <div style={{ padding: 30 }}>
      {/* HEADER */}
      <div className="analytics-header">
        <div className="analytics-header-info">
          <h1>Analiza performansi</h1>
          <div className="analytics-subtitle">
            Simulacija algoritama i analiza efikasnosti
          </div>
        </div>

        <div className="analytics-header-actions">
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

      {/* SIMULATION FORM */}
      <div className="performance-form-card">
        <div className="performance-form-header">
          <div className="performance-form-title">Pokreni simulaciju</div>
        </div>

        <div className="performance-form-controls">
          <div className="performance-input-group">
            <label className="performance-label">Algoritam</label>
            <select
              value={algoritam}
              onChange={(e) =>
                setAlgoritam(
                  e.target.value as "distribucioni_centar" | "magacinski_centar"
                )
              }
            >
              <option value="distribucioni_centar">Distribucioni centar</option>
              <option value="magacinski_centar">Magacinski centar</option>
            </select>
          </div>

          <div className="performance-input-group">
            <label className="performance-label">Broj simulacija</label>
            <input
              type="number"
              value={brojSimulacija}
              onChange={(e) => setBrojSimulacija(Number(e.target.value))}
              placeholder="10"
            />
          </div>

          <div className="performance-input-group">
            <label className="performance-label">Broj ambalaža</label>
            <input
              type="number"
              value={brojAmbalaža}
              onChange={(e) => setBrojAmbalaža(Number(e.target.value))}
              placeholder="100"
            />
          </div>

          <button
            className="btn btn-accent performance-btn-simulate"
            onClick={handleSimulate}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-small"></span>
                Simulacija...
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3 8L13 8M8 3L13 8L8 13"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Pokreni
              </>
            )}
          </button>
        </div>
      </div>

      {/* RESULTS */}
      {result && (
        <>
          <div className="performance-result-card">
            <div className="performance-result-header">
              <div className="performance-result-title">Rezultat simulacije</div>
              <button
                onClick={handleSaveReport}
                className="btn btn-accent"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M13 7V13H3V7M11 4L8 1L5 4M8 1V10"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Sačuvaj izveštaj
              </button>
            </div>

            <div className="performance-result-grid">
              <div className="performance-stat">
                <div className="performance-stat-label">Algoritam</div>
                <div className="performance-stat-value">{result.algoritam}</div>
              </div>

              <div className="performance-stat">
                <div className="performance-stat-label">Efikasnost</div>
                <div className="performance-stat-value">{result.efikasnost}</div>
              </div>

              <div className="performance-stat">
                <div className="performance-stat-label">Prosečno vreme</div>
                <div className="performance-stat-value">{result.prosecnoVreme}</div>
              </div>

              <div className="performance-stat">
                <div className="performance-stat-label">Maksimalno ambalaža</div>
                <div className="performance-stat-value">{result.maksimalnoAmbalaža}</div>
              </div>
            </div>

            <div className="performance-conclusion">
              <div className="performance-conclusion-label">Zaključak</div>
              <div className="performance-conclusion-text">{result.zakljucak}</div>
            </div>
          </div>

          {/* CHART */}
          <div className="chart-card">
            <div className="chart-title">Grafikon trajanja simulacija</div>
            <SimulationChart details={result.detalji} />
          </div>
        </>
      )}

      {/* REPORTS */}
      <div className="performance-reports-card">
        <div className="performance-reports-header">
          <div className="performance-reports-title">
            Prethodni izveštaji ({reports.length})
          </div>
        </div>

        <div className="performance-reports-list">
          {reports.length === 0 ? (
            <div className="performance-reports-empty">Nema izveštaja.</div>
          ) : (
            reports.map((r) => (
              <div key={r.id} className="performance-report-item">
                <div className="performance-report-info">
                  <div className="performance-report-name">{r.nazivIzvestaja}</div>
                  <div className="performance-report-meta">
                    {r.algoritam} • Efikasnost {r.efikasnost}
                  </div>
                </div>
                <Link to={`/performance/${r.id}`} className="performance-report-link">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M6 3L11 8L6 13"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Detalji
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};