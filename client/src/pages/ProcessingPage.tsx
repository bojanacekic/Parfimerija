import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuthHook";
import { IProcessingAPI } from "../api/processing/IProcessingAPI";
import { IAuditAPI } from "../api/audit/IAuditAPI";
import { ProcessedBatchDTO } from "../models/processing/ProcessedBatchDTO";
import { AuditLogDTO } from "../models/audit/AuditLogDTO";
import { ProcessingForm } from "../components/processing/ProcessingForm";
import { ProcessingTable } from "../components/processing/ProcessingTable";
import { ProcessingLog } from "../components/processing/ProcessingLog";

type Props = {
  processingAPI: IProcessingAPI;
  auditAPI: IAuditAPI;
};

export const ProcessingPage: React.FC<Props> = ({
  processingAPI,
  auditAPI,
}) => {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [perfumeType, setPerfumeType] = useState("Lavanda");
  const [bottleCount, setBottleCount] = useState(1);
  const [bottleVolumeMl, setBottleVolumeMl] = useState<150 | 250>(150);

  const [batches, setBatches] = useState<ProcessedBatchDTO[]>([]);
  const [logs, setLogs] = useState<AuditLogDTO[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    if (!token) return;
    const [b, l] = await Promise.all([
      processingAPI.getBatches(token),
      auditAPI.getAll(token),
    ]);
    setBatches(b);
    setLogs(l);
  };

  useEffect(() => {
    if (token) refresh();
  }, [token]);

  const processingLogs = useMemo(
    () =>
      logs.filter((l) => (l.description ?? "").startsWith("[PROCESSING]")),
    [logs]
  );

  const onStart = async () => {
    if (!token) {
      setError("Niste ulogovani.");
      return;
    }
    setError(null);

    await processingAPI.startProcessing(token, {
      perfumeType,
      bottleCount,
      bottleVolumeMl,
    });

    refresh();
  };

  return (
    <div style={{ padding: 30 }}>
      
      <div className="analytics-header">
        <div className="analytics-header-info">
          <h1>Prerada parfema</h1>
          <div className="analytics-subtitle">
            Kreiranje batch-eva i upravljanje preradom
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

      
      <ProcessingForm
        perfumeType={perfumeType}
        setPerfumeType={setPerfumeType}
        bottleCount={bottleCount}
        setBottleCount={setBottleCount}
        bottleVolumeMl={bottleVolumeMl}
        setBottleVolumeMl={setBottleVolumeMl}
        error={error}
        disabled={!token}
        onStart={onStart}
        onRefresh={refresh}
      />

      
      <div className="processing-grid">
        <ProcessingTable batches={batches} />
        <ProcessingLog logs={processingLogs} />
      </div>
    </div>
  );
};