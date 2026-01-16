import React from "react";
import { CreateWarehouseDTO } from "../../models/storage/CreateWarehouseDTO";

interface CreateWarehouseModalProps {
  show: boolean;
  onClose: () => void;
  newWarehouseData: CreateWarehouseDTO;
  setNewWarehouseData: (data: CreateWarehouseDTO) => void;
  onSave: () => Promise<void>;
}

export const CreateWarehouseModal: React.FC<CreateWarehouseModalProps> = ({
  show,
  onClose,
  newWarehouseData,
  setNewWarehouseData,
  onSave,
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
          <h3 style={{ margin: 0 }}>➕ Kreiraj novo skladište</h3>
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
              Naziv skladišta:
            </label>
            <input
              type="text"
              value={newWarehouseData.naziv}
              onChange={(e) =>
                setNewWarehouseData({
                  ...newWarehouseData,
                  naziv: e.target.value,
                })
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
              Lokacija:
            </label>
            <input
              type="text"
              value={newWarehouseData.lokacija}
              onChange={(e) =>
                setNewWarehouseData({
                  ...newWarehouseData,
                  lokacija: e.target.value,
                })
              }
              placeholder="Unesite lokaciju..."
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
              Maksimalan broj ambalaža:
            </label>
            <input
              type="number"
              min="1"
              value={newWarehouseData.maksimalanBrojAmbalaza}
              onChange={(e) =>
                setNewWarehouseData({
                  ...newWarehouseData,
                  maksimalanBrojAmbalaza: Number(e.target.value),
                })
              }
              style={{ width: "100%" }}
            />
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
                !newWarehouseData.naziv.trim() ||
                !newWarehouseData.lokacija.trim() ||
                newWarehouseData.maksimalanBrojAmbalaza <= 0
              }
              className="btn btn-accent"
              style={{
                opacity:
                  !newWarehouseData.naziv.trim() ||
                    !newWarehouseData.lokacija.trim() ||
                    newWarehouseData.maksimalanBrojAmbalaza <= 0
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
  );
};
