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
  processingBatches,
  getWarehouseCapacityInfo,
  getWarehouseAvailableCapacity,
}) => {
  if (!editingPackage) return null;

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

        <div style={{ padding: "20px" }}>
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
                const originalPackage = packages.find((p) => p.id === editingPackage.id);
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
                    {w.naziv} (ID: {w.id}) - {w.lokacija} |{capacity.current}/
                    {capacity.max}
                    {!isFull &&
                      !isCurrentWarehouse &&
                      ` (Slobodno: ${capacity.available})`}
                  </option>
                );
              })}
            </select>

            {(() => {
              const originalPackage = packages.find((p) => p.id === editingPackage.id);
              const isChangingWarehouse =
                originalPackage &&
                editingPackage.skladisteId !== originalPackage.skladisteId;
              const newWarehouseIsFull =
                getWarehouseAvailableCapacity(editingPackage.skladisteId) <= 0;

              return (
                isChangingWarehouse &&
                newWarehouseIsFull && (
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
                )
              );
            })()}
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: 700,
                fontSize: "14px",
              }}
            >
              Izaberite batch-eve prerade:
            </label>

            {processingBatches.length === 0 ? (
              <div
                className="card"
                style={{
                  padding: "20px",
                  textAlign: "center",
                  backgroundColor: "rgba(255, 152, 0, 0.15)",
                  borderLeft: "4px solid #ffa726",
                }}
              >
                <span style={{ color: "#ffa726", fontSize: "14px" }}>
                  ⚠️ Nema dostupnih batch-eva prerade.
                </span>
              </div>
            ) : (
              <>
                <select
                  multiple
                  size={8}
                  value={JSON.parse(editingPackage.parfemiIds || "[]")}
                  onChange={(e) => {
                    const selected = Array.from(
                      e.target.selectedOptions,
                      (option) => Number(option.value)
                    );
                    setEditingPackage({
                      ...editingPackage,
                      parfemiIds: JSON.stringify(selected),
                    });
                  }}
                  style={{ width: "100%" }}
                >
                  {processingBatches.map((batch) => (
                    <option key={batch.id} value={batch.id}>
                      {batch.perfumeType} - {batch.bottleCount} bočica ×{" "}
                      {batch.bottleVolumeMl}ml (ID: {batch.id})
                    </option>
                  ))}
                </select>
                <div
                  style={{
                    marginTop: "8px",
                    fontSize: "12px",
                    opacity: 0.7,
                  }}
                >
                  💡 Drži CTRL (ili CMD) i klikni da izabereš više batch-eva
                </div>
                <div
                  style={{
                    marginTop: "8px",
                    fontSize: "13px",
                    color: "#42a5f5",
                  }}
                >
                  Izabrano batch-eva:{" "}
                  <strong>
                    {JSON.parse(editingPackage.parfemiIds || "[]").length}
                  </strong>
                </div>
              </>
            )}
          </div>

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
              disabled={(() => {
                const originalPackage = packages.find((p) => p.id === editingPackage.id);
                const isChangingWarehouse =
                  originalPackage &&
                  editingPackage.skladisteId !== originalPackage.skladisteId;
                const newWarehouseIsFull =
                  isChangingWarehouse &&
                  getWarehouseAvailableCapacity(editingPackage.skladisteId) <= 0;

                return (
                  !editingPackage.naziv.trim() ||
                  !editingPackage.adresaPosiljaoca.trim() ||
                  editingPackage.skladisteId <= 0 ||
                  JSON.parse(editingPackage.parfemiIds || "[]").length === 0 ||
                  newWarehouseIsFull
                );
              })()}
              className="btn btn-accent"
              style={{
                opacity: (() => {
                  const originalPackage = packages.find(
                    (p) => p.id === editingPackage.id
                  );
                  const isChangingWarehouse =
                    originalPackage &&
                    editingPackage.skladisteId !== originalPackage.skladisteId;
                  const newWarehouseIsFull =
                    isChangingWarehouse &&
                    getWarehouseAvailableCapacity(editingPackage.skladisteId) <= 0;

                  return !editingPackage.naziv.trim() ||
                    !editingPackage.adresaPosiljaoca.trim() ||
                    editingPackage.skladisteId <= 0 ||
                    JSON.parse(editingPackage.parfemiIds || "[]").length === 0 ||
                    newWarehouseIsFull
                    ? 0.5
                    : 1;
                })(),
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
