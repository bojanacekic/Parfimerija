import React from "react";
import { WarehouseDTO } from "../../models/storage/WarehouseDTO";

interface ViewWarehouseModalProps {
  selectedWarehouse: WarehouseDTO | null;
  onClose: () => void;
}

export const ViewWarehouseModal: React.FC<ViewWarehouseModalProps> = ({
  selectedWarehouse,
  onClose,
}) => {
  if (!selectedWarehouse) return null;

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
          width: "600px",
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
          <h3 style={{ margin: 0 }}>
            Detalji skladišta #{selectedWarehouse.id}
          </h3>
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
            <strong style={{ display: "block", marginBottom: "6px" }}>
              Naziv:
            </strong>
            <div style={{ opacity: 0.8 }}>{selectedWarehouse.naziv}</div>
          </div>

          <div style={{ marginBottom: "15px" }}>
            <strong style={{ display: "block", marginBottom: "6px" }}>
              Lokacija:
            </strong>
            <div style={{ opacity: 0.8 }}>{selectedWarehouse.lokacija}</div>
          </div>

          <div style={{ marginBottom: "15px" }}>
            <strong style={{ display: "block", marginBottom: "6px" }}>
              Maksimalan broj ambalaža:
            </strong>
            <div style={{ fontWeight: 600, fontSize: "18px" }}>
              {selectedWarehouse.maksimalanBrojAmbalaza}
            </div>
          </div>

          <div style={{ marginTop: "20px", textAlign: "right" }}>
            <button onClick={onClose} className="btn btn-accent">
              Zatvori
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
