import React from "react";
import { CreatePackageDTO } from "../../models/storage/CreatePackageDTO";
import { WarehouseDTO } from "../../models/storage/WarehouseDTO";
import { ProcessedBatchDTO } from "../../models/processing/ProcessedBatchDTO";


interface CreatePackageModalProps {
  show: boolean;
  onClose: () => void;
  newPackageData: CreatePackageDTO;
  setNewPackageData: (data: CreatePackageDTO) => void;
  onSave: () => Promise<void>;
  warehouses: WarehouseDTO[];
  processingBatches: ProcessedBatchDTO[];
  getWarehouseCapacityInfo: (warehouseId: number) => {
    current: number;
    max: number;
    available: number;
    isFull: boolean;
  };
  getWarehouseAvailableCapacity: (warehouseId: number) => number;
  isBatchFullyUsed: (batchId: number) => boolean;
  getBatchAvailableCount: (batchId: number) => number;
}

export const CreatePackageModal: React.FC<CreatePackageModalProps> = ({
  show,
  onClose,
  newPackageData,
  setNewPackageData,
  onSave,
  warehouses,
  processingBatches,
  getWarehouseCapacityInfo,
  getWarehouseAvailableCapacity,
  isBatchFullyUsed,
  getBatchAvailableCount,
}) => {
  if (!show) return null;

  return (
    <div
  style={{
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.65)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: 16,
  }}
  onClick={onClose}
>
  <div
    className="card"
    style={{
      width: 700,
      maxWidth: "100%",
      borderRadius: 12,
      overflow: "hidden",
    }}
    onClick={(e) => e.stopPropagation()}
  >
    {/* Header */}
    <div
      style={{
        padding: "16px 24px",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "rgba(255,255,255,0.03)",
      }}
    >
      <h3 style={{ margin: 0 }}>➕ Kreiraj novu ambalažu</h3>
      <button onClick={onClose} className="btn btn-ghost">
        ✕
      </button>
    </div>

    {/* Content */}
    <div style={{ padding: "24px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
      
      {/* Naziv */}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <label style={{ fontWeight: 700 }}>Naziv ambalaže</label>
        <input
          type="text"
          value={newPackageData.naziv}
          onChange={(e) =>
            setNewPackageData({ ...newPackageData, naziv: e.target.value })
          }
          style={{ width: "100%", padding: 10, borderRadius: 8 }}
        />
      </div>

      {/* Adresa */}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <label style={{ fontWeight: 700 }}>Adresa pošiljaoca</label>
        <input
          type="text"
          value={newPackageData.adresaPosiljaoca}
          onChange={(e) =>
            setNewPackageData({ ...newPackageData, adresaPosiljaoca: e.target.value })
          }
          style={{ width: "100%", padding: 10, borderRadius: 8 }}
        />
      </div>

      {/* Skladište */}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <label style={{ fontWeight: 700 }}>Skladište</label>
        <select
          value={newPackageData.skladisteId}
          onChange={(e) =>
            setNewPackageData({ ...newPackageData, skladisteId: Number(e.target.value) })
          }
          style={{ width: "100%", padding: 10, borderRadius: 8 }}
        >
          <option value={0}>Izaberite skladište...</option>
          {warehouses.map((w) => {
            const cap = getWarehouseCapacityInfo(w.id);
            return (
              <option key={w.id} value={w.id} disabled={cap.isFull}>
                {cap.isFull && "⚠️ PUNO | "}
                {w.naziv} ({cap.current}/{cap.max})
              </option>
            );
          })}
        </select>
      </div>

      {/* Batch */}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <label style={{ fontWeight: 700 }}>Batch prerade</label>
        <select
          value={newPackageData.parfemiId}
          onChange={(e) =>
            setNewPackageData({ ...newPackageData, parfemiId: Number(e.target.value) })
          }
          style={{ width: "100%", padding: 10, borderRadius: 8 }}
        >
          <option value={0}>Izaberite batch...</option>
          {processingBatches.map((b) => {
            const used = isBatchFullyUsed(b.id);
            return (
              <option key={b.id} value={b.id} disabled={used}>
                {used ? `⚠️ POTROŠEN – ${b.perfumeType}` : b.perfumeType} ({b.bottleCount}×{b.bottleVolumeMl}ml)
              </option>
            );
          })}
        </select>
        <span style={{ fontSize: 12, color: "#aaa" }}>
          Dostupno: {getBatchAvailableCount(newPackageData.parfemiId)}
        </span>
      </div>

      {/* Količina */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button
          className="btn btn-standard"
          disabled={newPackageData.quantity <= 1}
          onClick={() =>
            setNewPackageData({ ...newPackageData, quantity: newPackageData.quantity - 1 })
          }
        >
          −
        </button>
        <div style={{ minWidth: 40, textAlign: "center", fontWeight: 700 }}>
          {newPackageData.quantity}
        </div>
        <button
          className="btn btn-standard"
          disabled={
            newPackageData.quantity >= getBatchAvailableCount(newPackageData.parfemiId)
          }
          onClick={() =>
            setNewPackageData({ ...newPackageData, quantity: newPackageData.quantity + 1 })
          }
        >
          +
        </button>
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 12 }}>
        <button onClick={onClose} className="btn btn-ghost">
          Otkaži
        </button>
        <button
          onClick={onSave}
          className="btn btn-accent"
          disabled={
            !newPackageData.naziv.trim() ||
            !newPackageData.adresaPosiljaoca.trim() ||
            newPackageData.skladisteId <= 0 ||
            newPackageData.parfemiId <= 0 ||
            newPackageData.quantity <= 0 ||
            getWarehouseAvailableCapacity(newPackageData.skladisteId) <= 0
          }
        >
          Sačuvaj
        </button>
      </div>

    </div>
  </div>
</div>

  );
};
