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
  isBatchAlreadyUsed: (batchId: number) => boolean;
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
  isBatchAlreadyUsed,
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
          <h3 style={{ margin: 0 }}>➕ Kreiraj novu ambalažu</h3>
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
              value={newPackageData.naziv}
              onChange={(e) =>
                setNewPackageData({ ...newPackageData, naziv: e.target.value })
              }
              placeholder="Unesite naziv..."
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
              value={newPackageData.adresaPosiljaoca}
              onChange={(e) =>
                setNewPackageData({
                  ...newPackageData,
                  adresaPosiljaoca: e.target.value,
                })
              }
              placeholder="Unesite adresu..."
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
              value={newPackageData.skladisteId}
              onChange={(e) =>
                setNewPackageData({
                  ...newPackageData,
                  skladisteId: Number(e.target.value),
                })
              }
              style={{
                width: "100%",
                fontSize: "14px",
              }}
            >
              <option value={0}>Izaberite skladište...</option>
              {warehouses.map((w) => {
                const capacity = getWarehouseCapacityInfo(w.id);

                return (
                  <option
                    key={w.id}
                    value={w.id}
                    disabled={capacity.isFull}
                    style={{
                      color: capacity.isFull ? "#ef5350" : "inherit",
                      fontWeight: capacity.isFull ? 700 : 400,
                    }}
                  >
                    {capacity.isFull && "⚠️ PUNO | "}
                    {w.naziv} (ID: {w.id}) - {w.lokacija} |{capacity.current}/
                    {capacity.max}
                    {!capacity.isFull && ` (Slobodno: ${capacity.available})`}
                  </option>
                );
              })}
            </select>

            {newPackageData.skladisteId > 0 &&
              getWarehouseAvailableCapacity(newPackageData.skladisteId) <= 0 && (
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
                  <br />
                  Prvo pokrenite preradu na stranici Production.
                </span>
              </div>
            ) : (
              <>
                <select
                  multiple
                  size={8}
                  value={JSON.parse(newPackageData.parfemiIds || "[]")}
                  onChange={(e) => {
                    const selected = Array.from(
                      e.target.selectedOptions,
                      (option) => Number(option.value)
                    );
                    setNewPackageData({
                      ...newPackageData,
                      parfemiIds: JSON.stringify(selected),
                    });
                  }}
                  style={{ width: "100%" }}
                >
                  {processingBatches.map((batch) => {
                    const isUsed = isBatchAlreadyUsed(batch.id);
                    return (
                      <option
                        key={batch.id}
                        value={batch.id}
                        style={{
                          color: isUsed ? "#ef5350" : "inherit",
                          fontWeight: isUsed ? 700 : 400,
                        }}
                      >
                        {isUsed && "⚠️ VEĆ KORIŠĆEN | "}
                        {batch.perfumeType} - {batch.bottleCount} bočica ×{" "}
                        {batch.bottleVolumeMl}ml (ID: {batch.id})
                      </option>
                    );
                  })}
                </select>

                {(() => {
                  const selectedBatches = JSON.parse(
                    newPackageData.parfemiIds || "[]"
                  );
                  const usedBatches = selectedBatches.filter((id: number) =>
                    isBatchAlreadyUsed(id)
                  );

                  return (
                    usedBatches.length > 0 && (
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
                        ⚠️ Upozorenje: {usedBatches.length} batch
                        {usedBatches.length === 1 ? "" : "-eva"} već korišćen
                        {usedBatches.length === 1 ? "" : "o"} u drugoj ambalaži! Jedan
                        parfem može biti samo u jednoj ambalaži.
                      </div>
                    )
                  );
                })()}
                <div style={{ marginTop: "8px", fontSize: "13px", color: "#42a5f5" }}>
                  Izabrano batch-eva:{" "}
                  <strong>
                    {JSON.parse(newPackageData.parfemiIds || "[]").length}
                  </strong>
                </div>
              </>
            )}

            <div
              className="card"
              style={{
                padding: "12px",
                fontSize: "13px",
                marginBottom: "15px",
                backgroundColor: "rgba(33, 150, 243, 0.15)",
                borderLeft: "4px solid #42a5f5",
              }}
            >
              <span style={{ color: "#42a5f5" }}>
                💡 <strong>Status:</strong> Nova ambalaža će automatski biti kreirana
                sa statusom <strong>SPAKOVAN</strong>. Status se menja u{" "}
                <strong>POSLAT</strong> kada pošaljete ambalažu na tab "Slanje".
              </span>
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
                disabled={
                  !newPackageData.naziv.trim() ||
                  !newPackageData.adresaPosiljaoca.trim() ||
                  newPackageData.skladisteId <= 0 ||
                  JSON.parse(newPackageData.parfemiIds || "[]").length === 0 ||
                  getWarehouseAvailableCapacity(newPackageData.skladisteId) <= 0
                }
                className="btn btn-accent"
                style={{
                  opacity:
                    !newPackageData.naziv.trim() ||
                      !newPackageData.adresaPosiljaoca.trim() ||
                      newPackageData.skladisteId <= 0 ||
                      JSON.parse(newPackageData.parfemiIds || "[]").length === 0 ||
                      getWarehouseAvailableCapacity(newPackageData.skladisteId) <= 0
                      ? 0.5
                      : 1,
                }}
              >
                Sačuvaj
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
