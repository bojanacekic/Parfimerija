import React, { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuthHook";
import { IProductionAPI } from "../api/production/IProductionAPI";
import { IAuditAPI } from "../api/audit/IAuditAPI";
import { useNavigate } from "react-router-dom";


export const ProductionPage: React.FC<{ productionAPI: IProductionAPI; auditAPI: IAuditAPI }> = ({ productionAPI, auditAPI }) => {
  const { token } = useAuth();
  const [plants, setPlants] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [plantType, setPlantType] = useState("");
  const [harvestType, setHarvestType] = useState("");
  const [harvestQty, setHarvestQty] = useState(1);
  const navigate = useNavigate();

  const refresh = async () => {
    if (!token) return;
    const p = await productionAPI.getAllPlants(token);
    setPlants(p);

    const allLogs = await auditAPI.getAll(token);
    setLogs(allLogs.filter((l: any) => (l.description ?? "").startsWith("[PRODUCTION]")));
  };

  useEffect(() => { refresh(); }, [token]);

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
  <div style={{ padding: 32, position: "relative", maxWidth: 900, margin: "0 auto" }}>
    
    {/* BACK */}
    <button
      onClick={() => navigate(-1)}
      className="btn btn-ghost"
      style={{
        position: "absolute",
        top: 16,
        right: 16,
        padding: "6px 14px",
        cursor: "pointer"
      }}
    >
      Nazad
    </button>

    <h2>Proizvodnja</h2>

    {/* AKCIJE */}
    <div className="card" style={{ marginBottom: 24, padding: 24 }}>
      <h3>Akcije</h3>

      {/* SADNJA */}
      <div style={{ marginTop: 20 }}>
        <label style={{ fontWeight: 500 }}>Tip biljke</label>
        <input
          value={plantType}
          onChange={e => setPlantType(e.target.value)}
          placeholder="npr. Lavanda"
          style={{
            width: "100%",
            marginTop: 6,
            padding: "10px",
            borderRadius: 6
          }}
        />

        <button
          className="btn btn-accent"
          style={{ marginTop: 12 }}
          onClick={onPlant}
          disabled={!plantType.trim()}
        >
          Zasadi
        </button>
      </div>

      {/* BERBA */}
      <div style={{ marginTop: 28 }}>
        <label style={{ fontWeight: 500 }}>Berba</label>

        <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
          <input
            value={harvestType}
            onChange={e => setHarvestType(e.target.value)}
            placeholder="Tip biljke"
            style={{
              flex: 2,
              padding: "10px",
              borderRadius: 6
            }}
          />

          <input
            type="number"
            min={1}
            value={harvestQty}
            onChange={e => setHarvestQty(Number(e.target.value))}
            style={{
              width: 120,
              padding: "10px",
              borderRadius: 6
            }}
          />
        </div>

        <button
          className="btn btn-standard"
          style={{ marginTop: 12 }}
          onClick={onHarvest}
          disabled={!harvestType.trim() || harvestQty <= 0}
        >
          Uberi
        </button>
      </div>

      <button
        className="btn btn-ghost"
        style={{ marginTop: 16 }}
        onClick={refresh}
      >
        Osveži
      </button>
    </div>

    {/* LISTA BILJAKA */}
    <div className="card" style={{ marginBottom: 24, padding: 24 }}>
      <h3>Biljke</h3>

      <div style={{ marginTop: 12, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: 8 }}>ID</th>
              <th style={{ textAlign: "left", padding: 8 }}>Tip</th>
              <th style={{ textAlign: "left", padding: 8 }}>Jačina</th>
              <th style={{ textAlign: "left", padding: 8 }}>Status</th>
              <th style={{ textAlign: "left", padding: 8 }}>Kreirano</th>
            </tr>
          </thead>
          <tbody>
            {plants.map(p => (
              <tr key={p.id}>
                <td style={{ padding: 8 }}>{p.id}</td>
                <td style={{ padding: 8 }}>{p.plantType}</td>
                <td style={{ padding: 8 }}>{p.oilStrength}</td>
                <td style={{ padding: 8 }}>{p.status}</td>
                <td style={{ padding: 8 }}>{String(p.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    {/* DNEVNIK */}
    <div className="card" style={{ padding: 24 }}>
      <h3>Dnevnik proizvodnje</h3>

      <div style={{ marginTop: 12 }}>
        {logs.map((l) => (
          <div
            key={l.id}
            style={{
              padding: 10,
              borderBottom: "1px solid var(--win11-divider)"
            }}
          >
            <div style={{ fontSize: 12, opacity: 0.7 }}>
              {String(l.createdAt)} • {l.type}
            </div>
            <div>{l.description}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

};
