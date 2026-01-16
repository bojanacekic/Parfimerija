import React from "react";
import { WarehouseDTO } from "../../models/storage/WarehouseDTO";

interface EditWarehouseModalProps {
  editingWarehouse: WarehouseDTO | null;
  onClose: () => void;
  setEditingWarehouse: (warehouse: WarehouseDTO) => void;
  onSave: () => Promise<void>;
}

export const EditWarehouseModal: React.FC<EditWarehouseModalProps> = ({
  editingWarehouse,
  onClose,
  setEditingWarehouse,
  onSave,
}) => {
  if (!editingWarehouse) return null;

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
            ✏️ Izmeni skladište #{editingWarehouse.id}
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
              value={editingWarehouse.naziv}
              onChange={(e) =>
                setEditingWarehouse({
                  ...editingWarehouse,
                  naziv: e.target.value,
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
              Lokacija:
            </label>
            <input
              type="text"
              value={editingWarehouse.lokacija}
              onChange={(e) =>
                setEditingWarehouse({
                  ...editingWarehouse,
                  lokacija: e.target.value,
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
              Maksimalan broj ambalaža:
            </label>
            <input
              type="number"
              min="1"
              value={editingWarehouse.maksimalanBrojAmbalaza}
              onChange={(e) =>
                setEditingWarehouse({
                  ...editingWarehouse,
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
                !editingWarehouse.naziv.trim() ||
                !editingWarehouse.lokacija.trim() ||
                editingWarehouse.maksimalanBrojAmbalaza <= 0
              }
              className="btn btn-accent"
              style={{
                opacity:
                  !editingWarehouse.naziv.trim() ||
                    !editingWarehouse.lokacija.trim() ||
                    editingWarehouse.maksimalanBrojAmbalaza <= 0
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
