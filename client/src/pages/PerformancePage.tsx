import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IPerformanceAPI } from "../api/performance/IPerformanceAPI";
import { RunSimulationDTO } from "../models/performance/RunSimulationDTO";
import { SimulationResultDTO } from "../models/performance/SimulationResultDTO";
import { PerformanceReportDTO } from "../models/performance/PerformanceReportDTO";
import { useAuth } from "../hooks/useAuthHook";
import { SimulationChart } from "../components/performance/SimulationChart";

// =======================
// PROPS
// =======================
type Props = {
  performanceAPI: IPerformanceAPI;
};

// =======================
// COMPONENT
// =======================
export const PerformancePage: React.FC<Props> = ({ performanceAPI }) => {
  const { token } = useAuth();
  const navigate = useNavigate();

  // -------- FORM STATE --------
  const [algoritam, setAlgoritam] = useState<
    "distribucioni_centar" | "magacinski_centar"
  >("distribucioni_centar");

  const [brojSimulacija, setBrojSimulacija] = useState<number>(10);
  const [brojAmbalaža, setBrojAmbalaža] = useState<number>(100);

  // -------- DATA STATE --------
  const [result, setResult] = useState<SimulationResultDTO | null>(null);
  const [reports, setReports] = useState<PerformanceReportDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // -------- LOAD REPORTS --------
  useEffect(() => {
    if (!token) return;

    performanceAPI
      .getReports(token)
      .then(setReports)
      .catch(() => {});
  }, [token, performanceAPI]);

  // -------- RUN SIMULATION --------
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

  // -------- SAVE REPORT --------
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

  // =======================
  // RENDER
  // =======================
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
        <h1>Analiza performansi</h1>

        <button
          onClick={() => navigate(-1)}
          className="btn btn-ghost"
        >
          Nazad
        </button>
      </div>

      {/* ================= SIMULATION FORM ================= */}
      <div className="card" style={{ padding: 16, marginBottom: 20 }}>
        <h3>Pokreni simulaciju</h3>

        <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
          <select
            value={algoritam}
            onChange={(e) =>
              setAlgoritam(
                e.target.value as "distribucioni_centar" | "magacinski_centar"
              )
            }
          >
            <option value="distribucioni_centar">
              Distribucioni centar
            </option>
            <option value="magacinski_centar">
              Magacinski centar
            </option>
          </select>

          <input
            type="number"
            value={brojSimulacija}
            onChange={(e) => setBrojSimulacija(Number(e.target.value))}
            placeholder="Broj simulacija"
          />

          <input
            type="number"
            value={brojAmbalaža}
            onChange={(e) => setBrojAmbalaža(Number(e.target.value))}
            placeholder="Broj ambalaža"
          />

          <button onClick={handleSimulate} disabled={loading}>
            {loading ? "Simulacija..." : "Pokreni"}
          </button>
        </div>
      </div>

      {/* ================= SIMULATION RESULT ================= */}
      {result && (
        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          <h3>Rezultat simulacije</h3>

          <p><b>Algoritam:</b> {result.algoritam}</p>
          <p><b>Efikasnost:</b> {result.efikasnost}</p>
          <p><b>Prosečno vreme:</b> {result.prosecnoVreme}</p>
          <p><b>Maksimalno ambalaža:</b> {result.maksimalnoAmbalaža}</p>
          <p><b>Zaključak:</b> {result.zakljucak}</p>

          <button
            onClick={handleSaveReport}
            className="btn btn-accent"
            style={{ marginTop: "12px" }}
          >
            Sačuvaj izveštaj
          </button>
        </div>
      )}

      {/* ================= SIMULATION CHART ================= */}
      {result && (
        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          <h3>Grafikon trajanja simulacija</h3>
          <SimulationChart details={result.detalji} />
        </div>
      )}

      {/* ================= REPORT LIST ================= */}
      <div className="card" style={{ padding: 16 }}>
        <h3>Prethodni izveštaji</h3>

        {reports.length === 0 && <p>Nema izveštaja.</p>}

        {reports.map((r) => (
          <div key={r.id} style={{ marginTop: 8 }}>
            <b>{r.nazivIzvestaja}</b> – {r.algoritam} (efikasnost {r.efikasnost})
            <br />
            <Link to={`/performance/${r.id}`}>Detalji izveštaja</Link>
          </div>
        ))}
      </div>
    </div>
  );
};
