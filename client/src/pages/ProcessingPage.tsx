import { useEffect, useMemo, useState } from "react";
import { IProcessingAPI } from "../api/processing/IProcessingAPI";
import { IAuditAPI } from "../api/audit/IAuditAPI";

type Props = {
  processingAPI: IProcessingAPI;
  auditAPI: IAuditAPI;
};

export const ProcessingPage: React.FC<Props> = ({
  processingAPI,
  auditAPI,
}) => {
  const [perfumeType, setPerfumeType] = useState("Lavender");
  const [bottleCount, setBottleCount] = useState(1);
  const [bottleVolumeMl, setBottleVolumeMl] = useState<150 | 250>(150);

  const [batches, setBatches] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

   async function refresh() {
      const token = localStorage.getItem("token");

      if (!token) {
        setLogs([]);
        return;
       }

      const [b, l] = await Promise.all([
        processingAPI.getProcessingBatches(),
        auditAPI.getAll(token),
       ]);

      setBatches(b);
      setLogs(l);
    }

  useEffect(() => {
    refresh();
  }, []);

  const productionLogs = useMemo(() => {
    return logs.filter(l =>
      (l.description ?? "").includes("[PROCESSING]")
    );
  }, [logs]);

  async function onStartProcessing() {
    setError(null);
    try {
      await processingAPI.startProcessing({
        perfumeType,
        bottleCount,
        bottleVolumeMl,
      });
      await refresh();
    } catch (e: any) {
      setError(e.message ?? "Processing failed");
    }
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>Prerada parfema</h2>

      <div style={{ display: "grid", gap: 8, maxWidth: 420 }}>
        <label>
          Tip parfema:
          <input
            value={perfumeType}
            onChange={e => setPerfumeType(e.target.value)}
          />
        </label>

        <label>
          Broj bočica:
          <input
            type="number"
            min={1}
            value={bottleCount}
            onChange={e => setBottleCount(Number(e.target.value))}
          />
        </label>

        <label>
          Zapremina bočice:
          <select
            value={bottleVolumeMl}
            onChange={e =>
              setBottleVolumeMl(Number(e.target.value) as 150 | 250)
            }
          >
            <option value={150}>150 ml</option>
            <option value={250}>250 ml</option>
          </select>
        </label>

        <button onClick={onStartProcessing}>
          Započni preradu
        </button>

        {error && <div style={{ color: "crimson" }}>{error}</div>}
      </div>

      <hr style={{ margin: "16px 0" }} />

      <h3>Batch-evi prerade</h3>
      <ul>
        {batches.map(b => (
          <li key={b.id}>
            #{b.id} {b.perfumeType} — {b.bottleCount}x{b.bottleVolumeMl}ml
            (biljke: {b.plantsNeeded})
          </li>
        ))}
      </ul>

      <hr style={{ margin: "16px 0" }} />

      <h3>Dnevnik prerade</h3>
      <ul>
        {productionLogs.map(l => (
          <li key={l.id}>
            [{l.type}]{" "}
            {new Date(l.createdAt).toLocaleString()} — {l.description}
          </li>
        ))}
      </ul>
    </div>
  );
};
