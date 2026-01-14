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

        <button
          className="btn btn-ghost"
          style={{ marginTop: 12 }}
          onClick={refresh}
        >
          Osveži
        </button>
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
                  <td style={{ padding: 8 }}>{p.oilStrength}</td>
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
