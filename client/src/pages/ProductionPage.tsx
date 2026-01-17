import React, { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuthHook";
import { IProductionAPI } from "../api/production/IProductionAPI";
import { IAuditAPI } from "../api/audit/IAuditAPI";
import { useNavigate } from "react-router-dom";
import { AuditLogDTO } from "../models/audit/AuditLogDTO";
import { ProductionForm } from "../components/production/ProductionForm";
import { PlantsTable } from "../components/production/PlantsTable";
import { ProductionLog } from "../components/production/ProductionLog";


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
      style={{
        position: "absolute",
        top: 16,
        right: 16,
      }}
    >
      Nazad
    </button>

    <h2>Proizvodnja</h2>

    <ProductionForm
      plants={plants}
      plantType={plantType}
      setPlantType={setPlantType}
      harvestType={harvestType}
      setHarvestType={setHarvestType}
      harvestQty={harvestQty}
      setHarvestQty={setHarvestQty}
      adjustPlantId={adjustPlantId}
      setAdjustPlantId={setAdjustPlantId}
      adjustPercent={adjustPercent}
      setAdjustPercent={setAdjustPercent}
      onPlant={onPlant}
      onHarvest={onHarvest}
      onAdjustOil={onAdjustOil}
    />

    <PlantsTable plants={plants} />

    <ProductionLog logs={logs} />
  </div>
);


};