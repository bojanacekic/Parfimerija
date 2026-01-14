import React, { useEffect, useMemo, useState } from "react";
import { IProcessingAPI } from "../api/processing/IProcessingAPI";
import { IAuditAPI } from "../api/audit/IAuditAPI";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuthHook";

import { ProcessedBatchDTO } from "../models/processing/ProcessedBatchDTO";
import { AuditLogDTO } from "../models/audit/AuditLogDTO";
import { StartProcessingDTO } from "../models/processing/StartProcessingDTO";

type Props = {
  processingAPI: IProcessingAPI;
  auditAPI: IAuditAPI;
};

export const ProcessingPage: React.FC<Props> = ({
  processingAPI,
  auditAPI,
}) => {
  const navigate = useNavigate();
  const { token, user } = useAuth();

  const [perfumeType, setPerfumeType] = useState("Lavanda");
  const [bottleCount, setBottleCount] = useState(1);
  const [bottleVolumeMl, setBottleVolumeMl] = useState<150 | 250>(150);

  const [batches, setBatches] = useState<ProcessedBatchDTO[]>([]);
  const [logs, setLogs] = useState<AuditLogDTO[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    if (!token) return;

    try {
      const [b, l] = await Promise.all([
        processingAPI.getBatches(token),
        auditAPI.getAll(token),
      ]);

      setBatches(b);
      setLogs(l);
    } catch (err) {
      console.error("Error refreshing data:", err);
    }
  };

  useEffect(() => {
    if (token) {
      refresh();
    }
  }, [token]);

  const processingLogs = useMemo(() => {
    return logs.filter(l =>
      (l.description ?? "").startsWith("[PROCESSING]")
    );
  }, [logs]);

  const translateProcessingLog = (text: string) => {
    return text.replace("[PROCESSING]", "[PRERADA]");
  }

  const onStartProcessing = async () => {
    if (!token) {
      setError("Niste ulogovani!");
      return;
    }

    setError(null);

    const payload: StartProcessingDTO = {
      perfumeType,
      bottleCount,
      bottleVolumeMl,
    };

    try {
      await processingAPI.startProcessing(token, payload);
      await refresh();
    } catch (e) {
      const message =
        e instanceof Error
          ? e.message
          : "Processing failed";

      setError(message);
    }
  };

  return (
    <div style={{ padding: 24, position: "relative" }}>
      <div style={{ position: "absolute", top: 50, right: 16, fontSize: 12, color: "#666" }}>
        Token: {token ? " Učitan" : " Nedostaje"}
        {user && ` | User: ${user.username}`}
      </div>

      <button
        onClick={() => navigate(-1)}
        className="btn btn-ghost"
        style={{
          position: "absolute",
          top: 16,
          right: 16,
          padding: "6px 12px",
          cursor: "pointer",
        }}
      >
        Nazad
      </button>

      <h2>Prerada parfema</h2>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>Upisite sta želite da preradite:</h3>

        <div className="flex gap-2" style={{ marginTop: 12 }}>
          <input
            value={perfumeType}
            onChange={e => setPerfumeType(e.target.value)}
            placeholder="Tip parfema (npr Lavanda)"
            style={{
              padding: "10px 12px",
              fontSize: 15,
              borderRadius: 10,
              border: "1px solid var(--win11-divider)",
              width: "100%",
            }}
          />
        </div>

        <div className="flex gap-2" style={{ marginTop: 12 }}>
          <input
            type="number"
            min={1}
            value={bottleCount}
            onChange={e => setBottleCount(Number(e.target.value))}
            placeholder="Broj bočica"
          />

          <select
            value={bottleVolumeMl}
            onChange={e =>
              setBottleVolumeMl(Number(e.target.value) as 150 | 250)
            }
          >
            <option value={150}>150 ml</option>
            <option value={250}>250 ml</option>
          </select>

          <button
            className="btn btn-accent"
            onClick={onStartProcessing}
            disabled={!token || !perfumeType.trim() || bottleCount <= 0}
            title={!token ? "Token nije učitan" : ""}
          >
            Započni
          </button>
        </div>

        {error && (
          <div style={{ marginTop: 12, color: "crimson" }}>
            {error}
          </div>
        )}

        <button
          className="btn btn-ghost"
          style={{ marginTop: 12 }}
          onClick={refresh}
          disabled={!token}
        >
          Osveži
        </button>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>Batch-evi prerade</h3>

        <div style={{ marginTop: 12, overflowX: "auto" }}>
          {batches.length === 0 ? (
            <div style={{ padding: 20, textAlign: "center", color: "#666" }}>
              Nema batch-eva prerade. Pokrenite preradu da biste videli rezultate.
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={{ textAlign: "left", padding: 8 }}>ID</th>
                  <th style={{ textAlign: "left", padding: 8 }}>Parfem</th>
                  <th style={{ textAlign: "left", padding: 8 }}>Bočice</th>
                  <th style={{ textAlign: "left", padding: 8 }}>Zapremina</th>
                  <th style={{ textAlign: "left", padding: 8 }}>Biljke</th>
                </tr>
              </thead>
              <tbody>
                {batches.map(b => (
                  <tr key={b.id}>
                    <td style={{ padding: 8 }}>{b.id}</td>
                    <td style={{ padding: 8 }}>{b.perfumeType}</td>
                    <td style={{ padding: 8 }}>{b.bottleCount}</td>
                    <td style={{ padding: 8 }}>{b.bottleVolumeMl} ml</td>
                    <td style={{ padding: 8 }}>{b.plantsNeeded}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="card">
        <h3>Dnevnik prerade</h3>

        <div style={{ marginTop: 12 }}>
          {processingLogs.length === 0 ? (
            <div style={{ padding: 20, textAlign: "center", color: "#666" }}>
              Nema logova prerade.
            </div>
          ) : (
            processingLogs.map(l => (
              <div
                key={l.id}
                style={{
                  padding: 8,
                  borderBottom: "1px solid var(--win11-divider)",
                }}
              >
                <div style={{ fontSize: 12, opacity: 0.8 }}>
                  {String(l.createdAt)} • {l.type}
                </div>
                <div style={{ whiteSpace: "pre-line" }}>
                  {translateProcessingLog(l.description ?? "")}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};