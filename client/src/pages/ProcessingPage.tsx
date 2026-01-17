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
      logs.filter(l =>
        (l.description ?? "").startsWith("[PROCESSING]")
      ),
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
    <div style={{
    padding: 24,
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: 32,
  }}>
      <button
        onClick={() => navigate(-1)}
        className="btn btn-ghost"
        style={{ position: "absolute", top: 16, right: 16 }}
      >
        Nazad
      </button>

      <h2>Prerada parfema</h2>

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

      <ProcessingTable batches={batches} />

      <ProcessingLog logs={processingLogs} />
    </div>
  );
};
