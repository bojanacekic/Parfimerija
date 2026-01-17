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
        background: "rgba(0, 0, 0, 0.8)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: "700px",
          maxWidth: "90%",
          padding: 0,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3 style={{ margin: 0 }}>➕ Kreiraj novu ambalažu</h3>
          <button onClick={onClose} className="btn btn-ghost">
            ✕
          </button>
        </div>

        <div style={{ padding: "20px" }}>
          <label style={{ fontWeight: 700 }}>Naziv ambalaže:</label>
          <input
            type="text"
            value={newPackageData.naziv}
            onChange={(e) =>
              setNewPackageData({ ...newPackageData, naziv: e.target.value })
            }
            style={{ width: "100%", marginBottom: 12 }}
          />

          <label style={{ fontWeight: 700 }}>Adresa pošiljaoca:</label>
          <input
            type="text"
            value={newPackageData.adresaPosiljaoca}
            onChange={(e) =>
              setNewPackageData({
                ...newPackageData,
                adresaPosiljaoca: e.target.value,
              })
            }
            style={{ width: "100%", marginBottom: 12 }}
          />

          <label style={{ fontWeight: 700 }}>Skladište:</label>
          <select
            value={newPackageData.skladisteId}
            onChange={(e) =>
              setNewPackageData({
                ...newPackageData,
                skladisteId: Number(e.target.value),
              })
            }
            style={{ width: "100%", marginBottom: 12 }}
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

          <label style={{ fontWeight: 700 }}>Batch prerade:</label>
          <select
            value={newPackageData.parfemiId}
            onChange={(e) =>
              setNewPackageData({
                ...newPackageData,
                parfemiId: Number(e.target.value),
              })
            }
            style={{ width: "100%", marginBottom: 12 }}
          >
            <option value={0}>Izaberite batch...</option>
            {processingBatches.map((b) => {
              const used = isBatchFullyUsed(b.id);
              return (
                <option key={b.id} value={b.id} disabled={used}>
                  {used
                    ? `⚠️ POTROSEN – ${b.perfumeType}`
                    : b.perfumeType}
                  {" "}({b.bottleCount} × {b.bottleVolumeMl}ml)
                </option>
              );
            })}

          </select>

          <label style={{ fontWeight: 700 }}>Količina:</label>
          <label style={{ fontWeight: 700 }}>
            (dostupno: {getBatchAvailableCount(newPackageData.parfemiId)})
          </label>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <button
              className="btn btn-standard"
              disabled={newPackageData.quantity <= 1}
              onClick={() =>
                setNewPackageData({
                  ...newPackageData,
                  quantity: newPackageData.quantity - 1,
                })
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
                newPackageData.quantity >=
                getBatchAvailableCount(newPackageData.parfemiId)
              }

              onClick={() =>
                setNewPackageData({
                  ...newPackageData,
                  quantity: newPackageData.quantity + 1,
                })
              }
            >
              +
            </button>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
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
