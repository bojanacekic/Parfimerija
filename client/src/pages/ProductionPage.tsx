import React, { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuthHook";
import { IProductionAPI } from "../api/production/IProductionAPI";
import { IAuditAPI } from "../api/audit/IAuditAPI";
import { useNavigate } from "react-router-dom";
import { AuditLogDTO } from "../models/audit/AuditLogDTO";



type ProductionPlant = {
  id: number;
  plantType: string;
  oilStrength: number;
  status: string;
  createdAt: string | Date;
};



export const ProductionPage: React.FC<{
  productionAPI: IProductionAPI;
  auditAPI: IAuditAPI;
}> = ({ productionAPI, auditAPI }) => {
  const { token } = useAuth();
  const [plants, setPlants] = useState<ProductionPlant[]>([]);
  const [logs, setLogs] = useState<AuditLogDTO[]>([]);
  const [plantType, setPlantType] = useState("");
  const [harvestType, setHarvestType] = useState("");
  const [harvestQty, setHarvestQty] = useState(1);
  const [balanceType, setBalanceType] = useState("");
  const [processedOil, setProcessedOil] = useState(0);
  const [adjustPlantId, setAdjustPlantId] = useState<number | "">("");
  const [adjustPercent, setAdjustPercent] = useState(100);

  const navigate = useNavigate();

  const refresh = async () => {
    if (!token) return;

    const p = (await productionAPI.getAllPlants(token)) as ProductionPlant[];
    setPlants(p);

    try {
      const allLogs = await auditAPI.getAll(token);
      setLogs(
        allLogs.filter(l =>
          (l.description ?? "").startsWith("[PRODUCTION]")
        )
      );
    } catch (e) {
      if (e instanceof Error) {
        console.warn("Audit not accessible:", e.message);
        setLogs([]);
      } else {
        throw e;
      }
    }
  };

  const translateProductionLog = (text: string) =>{
    return text.replace("[PRODUCTION]", "[PROIZVODNJA]");
  }

  const plantStatusSR: Record<string, string>={
    PLANTED: "ZASADJENA",
    HARVESTED: "UBRANA",
  }

  useEffect(() => {
    refresh();
  }, [token]);

  const onPlant = async () => {
    if (!token) return;
    await productionAPI.plant(token, plantType);
    setPlantType("");
    await refresh();
  };

  const onHarvest = async () => {
    if (!token) return;
    await productionAPI.harvest(token, harvestType, harvestQty);
    await refresh();
  };

  const onBalance = async() =>{
    if(!token) return;

    await productionAPI.balance(
      token,
      balanceType,
      processedOil
    );

    setBalanceType("");
    setProcessedOil(0);
    await refresh();
  };

  const onAdjustOil = async () => {
  if (!token) return;
  if (!adjustPlantId) return;

  await productionAPI.adjust(
    token,
    Number(adjustPlantId),
    adjustPercent
  );

  setAdjustPlantId("");
  setAdjustPercent(100);
  await refresh();
};


  return (
    <div style={{ padding: 24, position: "relative" }}>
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

      <h2>Proizvodnja</h2>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>Unesite željene podatke:</h3>

        <div className="flex gap-2" style={{ marginTop: 12 }}>
          <input
            value={plantType}
            onChange={e => setPlantType(e.target.value)}
            placeholder="Tip biljke (npr Lavanda)"
          />
          
          <button
            className="btn btn-accent"
            onClick={onPlant}
            disabled={!plantType.trim()}
          >
            Zasadi
          </button>
        </div>
        <div className="flex gap-2" style={{ marginTop: 12 }}>  
</div>
<div className="flex gap-2" style={{ marginTop: 12 }}>
  <select
    value={adjustPlantId}
    onChange={e =>
      setAdjustPlantId(e.target.value ? Number(e.target.value) : "")
    }
  >
    <option value="">Izaberi biljku</option>
    {plants
      .filter(p => p.status === "PLANTED")
      .map(p => (
        <option key={p.id} value={p.id}>
          #{p.id} – {p.plantType} ({p.oilStrength})
        </option>
      ))}
  </select>

  <input
    type="number"
    min={0}
    max={100}
    value={adjustPercent}
    onChange={e => setAdjustPercent(Number(e.target.value))}
    placeholder="Procenat (0–100)"
  />

  <button
    className="btn btn-standard"
    onClick={onAdjustOil}
    disabled={!adjustPlantId || adjustPercent < 0}
  >
    Promeni jačinu ulja
  </button>
</div>



        <div className="flex gap-2" style={{ marginTop: 12 }}>
          <input
            value={harvestType}
            onChange={e => setHarvestType(e.target.value)}
            placeholder="Tip za berbu"
          />
          <input
            type="number"
            value={harvestQty}
            onChange={e => setHarvestQty(Number(e.target.value))}
          />
          <button
            className="btn btn-standard"
            onClick={onHarvest}
            disabled={!harvestType.trim() || harvestQty <= 0}
          >
            Uberi
          </button>
        </div>

        
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>Biljke</h3>

        <div style={{ marginTop: 12, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: 8 }}>ID</th>
                <th style={{ textAlign: "left", padding: 8 }}>Tip</th>
                <th style={{ textAlign: "left", padding: 8 }}>Ulje</th>
                <th style={{ textAlign: "left", padding: 8 }}>Status</th>
                <th style={{ textAlign: "left", padding: 8 }}>Vreme proizvodnje</th>
              </tr>
            </thead>
            <tbody>
              {plants.map(p => (
                <tr key={p.id}>
                  <td style={{ padding: 8 }}>{p.id}</td>
                  <td style={{ padding: 8 }}>{p.plantType}</td>
                  <td style={{ padding: 8 ,
                    color: p.oilStrength > 4 ? "red" : "inherit",
                    fontWeight: p.oilStrength > 4 ? 700 : "normal",
                  }}>{p.oilStrength}</td>
                  <td style={{ padding: 8 }}>{plantStatusSR[p.status] ?? p.status}</td>
                  <td style={{ padding: 8 }}>{String(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3>Dnevnik proizvodnje</h3>

        <div style={{ marginTop: 12 }}>
          {logs.map(l => (
            <div
              key={l.id}
              style={{ padding: 8, borderBottom: "1px solid var(--win11-divider)" }}
            >
              <div style={{ fontSize: 12, opacity: 0.8 }}>
                {String(l.createdAt)} • {l.type}
              </div>
              <div>{translateProductionLog(l.description ?? "" )}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
