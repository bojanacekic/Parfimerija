import React from "react";
import { PackageDTO } from "../../models/storage/PackageDTO";
import { WarehouseDTO } from "../../models/storage/WarehouseDTO";
import { ProcessedBatchDTO } from "../../models/processing/ProcessedBatchDTO";

interface EditPackageModalProps {
  editingPackage: PackageDTO | null;
  onClose: () => void;
  setEditingPackage: (pkg: PackageDTO) => void;
  onSave: () => Promise<void>;
  warehouses: WarehouseDTO[];
  packages: PackageDTO[];
  processingBatches: ProcessedBatchDTO[];
  getWarehouseCapacityInfo: (warehouseId: number) => {
    current: number;
    max: number;
    available: number;
    isFull: boolean;
  };
  getWarehouseAvailableCapacity: (warehouseId: number) => number;
}

export const EditPackageModal: React.FC<EditPackageModalProps> = ({
  editingPackage,
  onClose,
  setEditingPackage,
  onSave,
  warehouses,
  packages,
  getWarehouseCapacityInfo,
  getWarehouseAvailableCapacity,
}) => {
  if (!editingPackage) return null;

  const originalPackage = packages.find((p) => p.id === editingPackage.id);
  const isChangingWarehouse =
    originalPackage &&
    editingPackage.skladisteId !== originalPackage.skladisteId;
  const newWarehouseIsFull =
    isChangingWarehouse &&
    getWarehouseAvailableCapacity(editingPackage.skladisteId) <= 0;

  const isFormValid =
    editingPackage.naziv.trim() &&
    editingPackage.adresaPosiljaoca.trim() &&
    editingPackage.skladisteId > 0 &&
    !newWarehouseIsFull;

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
        overflow: "auto",
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: "700px",
          maxWidth: "90%",
          maxHeight: "90vh",
          overflowY: "auto",
          padding: 0,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3 style={{ margin: 0 }}>✏️ Izmeni ambalažu #{editingPackage.id}</h3>
          <button
            onClick={onClose}
            className="btn btn-ghost"
            style={{ padding: "4px 12px" }}
          >
            ✕
          </button>
        </div>

        {/* BODY */}
        <div style={{ padding: "20px" }}>
          {/* NAZIV */}
          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: 700,
                fontSize: "14px",
              }}
            >
              Naziv ambalaže:
            </label>
            <input
              type="text"
              value={editingPackage.naziv}
              onChange={(e) =>
                setEditingPackage({ ...editingPackage, naziv: e.target.value })
              }
              style={{ width: "100%" }}
            />
          </div>

          {/* ADRESA */}
          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: 700,
                fontSize: "14px",
              }}
            >
              Adresa pošiljaoca:
            </label>
            <input
              type="text"
              value={editingPackage.adresaPosiljaoca}
              onChange={(e) =>
                setEditingPackage({
                  ...editingPackage,
                  adresaPosiljaoca: e.target.value,
                })
              }
              style={{ width: "100%" }}
            />
          </div>

          {/* SKLADIŠTE */}
          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: 700,
                fontSize: "14px",
              }}
            >
              Skladište:
            </label>
            <select
              value={editingPackage.skladisteId}
              onChange={(e) =>
                setEditingPackage({
                  ...editingPackage,
                  skladisteId: Number(e.target.value),
                })
              }
              style={{
                width: "100%",
                fontSize: "14px",
              }}
            >
              {warehouses.map((w) => {
                const isCurrentWarehouse = w.id === originalPackage?.skladisteId;
                const capacity = getWarehouseCapacityInfo(w.id);
                const isFull = capacity.isFull && !isCurrentWarehouse;

                return (
                  <option
                    key={w.id}
                    value={w.id}
                    disabled={isFull}
                    style={{
                      color: isFull
                        ? "#ef5350"
                        : isCurrentWarehouse
                          ? "#42a5f5"
                          : "inherit",
                      fontWeight: isFull || isCurrentWarehouse ? 700 : 400,
                    }}
                  >
                    {isFull && "⚠️ PUNO | "}
                    {isCurrentWarehouse && "📍 TRENUTNO | "}
                    {w.naziv} (ID: {w.id}) - {w.lokacija} | {capacity.current}/
                    {capacity.max}
                    {!isFull &&
                      !isCurrentWarehouse &&
                      ` (Slobodno: ${capacity.available})`}
                  </option>
                );
              })}
            </select>

            {/* UPOZORENJE AKO JE SKLADIŠTE PUNO */}
            {isChangingWarehouse && newWarehouseIsFull && (
              <div
                style={{
                  marginTop: "8px",
                  padding: "8px",
                  backgroundColor: "rgba(244, 67, 54, 0.15)",
                  borderLeft: "4px solid #ef5350",
                  borderRadius: "4px",
                  fontSize: "13px",
                  color: "#ef5350",
                  fontWeight: 600,
                }}
              >
                ⚠️ Izabrano skladište je popunjeno! Molimo izaberite drugo
                skladište.
              </div>
            )}
          </div>

          {/* DUGMAD */}
          <div
            style={{
              marginTop: "20px",
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
            }}
          >
            <button onClick={onClose} className="btn btn-ghost">
              Otkaži
            </button>
            <button
              onClick={onSave}
              disabled={!isFormValid}
              className="btn btn-accent"
              style={{
                opacity: isFormValid ? 1 : 0.5,
              }}
            >
              Sačuvaj
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};