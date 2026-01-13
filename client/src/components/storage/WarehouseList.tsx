import React, { useMemo, useState } from "react";
import { WarehouseDTO } from "../../models/storage/WarehouseDTO";

interface WarehouseListProps {
  warehouses: WarehouseDTO[];
  isLoading?: boolean;
  onView?: (warehouse: WarehouseDTO) => void;
  onEdit?: (warehouse: WarehouseDTO) => void;
  onDelete?: (id: number) => void;
  onCheckCapacity?: (id: number) => void;
}

export const WarehouseList: React.FC<WarehouseListProps> = ({
  warehouses,
  isLoading,
  onView,
  onEdit,
  onDelete,
  onCheckCapacity,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"naziv" | "lokacija" | "kapacitet">("naziv");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const filteredAndSortedWarehouses = useMemo(() => {
    let filtered = warehouses;

    if (searchTerm) {
      filtered = filtered.filter(
        (w) =>
          w.naziv.toLowerCase().includes(searchTerm.toLowerCase()) ||
          w.lokacija.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return [...filtered].sort((a, b) => {
      let comparison = 0;

      if (sortBy === "naziv") {
        comparison = a.naziv.localeCompare(b.naziv);
      } else if (sortBy === "lokacija") {
        comparison = a.lokacija.localeCompare(b.lokacija);
      } else if (sortBy === "kapacitet") {
        comparison = a.maksimalanBrojAmbalaza - b.maksimalanBrojAmbalaza;
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });
  }, [warehouses, searchTerm, sortBy, sortOrder]);

  const toggleSort = (column: "naziv" | "lokacija" | "kapacitet") => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <div className="spinner"></div>
        <p style={{ marginTop: 10 }}>Učitavanje skladišta...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div
        style={{
          padding: "20px",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <h3 style={{ margin: 0 }}>Skladišta</h3>
        <span style={{ fontSize: "14px", marginTop: "8px", display: "block" }}>
          Ukupno: <strong>{warehouses.length}</strong>
        </span>
      </div>

      {/* Search */}
      <div style={{ padding: "20px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}>
        <label
          style={{
            display: "block",
            marginBottom: "6px",
            fontSize: "14px",
            fontWeight: 600,
          }}
        >
          Pretraga:
        </label>
        <input
          type="text"
          placeholder="Pretraži po nazivu ili lokaciji..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: "100%" }}
        />
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "14px",
          }}
        >
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}>
              <th
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 700,
                  width: "60px",
                }}
              >
                ID
              </th>
              <th
                onClick={() => toggleSort("naziv")}
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 700,
                  cursor: "pointer",
                  userSelect: "none",
                }}
              >
                Naziv {sortBy === "naziv" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th
                onClick={() => toggleSort("lokacija")}
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 700,
                  cursor: "pointer",
                  userSelect: "none",
                }}
              >
                Lokacija {sortBy === "lokacija" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th
                onClick={() => toggleSort("kapacitet")}
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 700,
                  cursor: "pointer",
                  userSelect: "none",
                }}
              >
                Maks. Ambalaža{" "}
                {sortBy === "kapacitet" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th
                style={{
                  padding: "12px 16px",
                  textAlign: "center",
                  fontWeight: 700,
                  width: "320px",
                }}
              >
                Akcije
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedWarehouses.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  style={{
                    textAlign: "center",
                    padding: "40px",
                    opacity: 0.6,
                    fontStyle: "italic",
                  }}
                >
                  Nema pronađenih skladišta
                </td>
              </tr>
            ) : (
              filteredAndSortedWarehouses.map((warehouse, index) => (
                <tr
                  key={warehouse.id}
                  style={{
                    borderBottom:
                      index < filteredAndSortedWarehouses.length - 1
                        ? "1px solid rgba(255, 255, 255, 0.05)"
                        : "none",
                  }}
                >
                  <td
                    style={{
                      padding: "12px 16px",
                      fontWeight: 600,
                    }}
                  >
                    {warehouse.id}
                  </td>
                  <td style={{ padding: "12px 16px" }}>{warehouse.naziv}</td>
                  <td style={{ padding: "12px 16px", opacity: 0.8 }}>
                    {warehouse.lokacija}
                  </td>
                  <td style={{ padding: "12px 16px", fontWeight: 600 }}>
                    {warehouse.maksimalanBrojAmbalaza}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div
                      style={{
                        display: "flex",
                        gap: "6px",
                        justifyContent: "center",
                        flexWrap: "wrap",
                      }}
                    >
                      {onView && (
                        <button
                          onClick={() => onView(warehouse)}
                          className="btn btn-standard"
                          style={{ padding: "6px 12px", fontSize: "12px" }}
                          title="Prikaži detalje"
                        >
                          📄 Detalji
                        </button>
                      )}

                      {onCheckCapacity && (
                        <button
                          onClick={() => onCheckCapacity(warehouse.id)}
                          className="btn btn-standard"
                          style={{ padding: "6px 12px", fontSize: "12px" }}
                          title="Proveri kapacitet"
                        >
                          📊 Kapacitet
                        </button>
                      )}

                      {onEdit && (
                        <button
                          onClick={() => onEdit(warehouse)}
                          className="btn btn-standard"
                          style={{ padding: "6px 12px", fontSize: "12px" }}
                          title="Izmeni skladište"
                        >
                          ✏️ Izmeni
                        </button>
                      )}

                      {onDelete && (
                        <button
                          onClick={() => onDelete(warehouse.id)}
                          className="btn btn-standard"
                          style={{
                            padding: "6px 12px",
                            fontSize: "12px",
                            color: "#ef5350",
                          }}
                          title="Obriši skladište"
                        >
                          🗑️ Obriši
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};