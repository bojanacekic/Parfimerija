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
      <div style={{ textAlign: "center", padding: "40px", color: "#333" }}>
        Učitavanje skladišta...
      </div>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "15px",
          paddingBottom: "12px",
          borderBottom: "2px solid #ddd",
        }}
      >
        <div>
          <h3 style={{ margin: 0, color: "#222" }}>Skladišta</h3>
          <span style={{ color: "#444", fontSize: "14px" }}>
            Ukupno: <strong>{warehouses.length}</strong>
          </span>
        </div>
      </div>

      {/* Search */}
      <div style={{ marginBottom: "15px" }}>
        <input
          type="text"
          placeholder="Pretraži po nazivu ili lokaciji..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: "100%",
            padding: "10px 12px",
            fontSize: "14px",
            color: "#222",
            background: "white",
            border: "2px solid #ccc",
            borderRadius: "4px",
          }}
        />
      </div>

      {/* Table */}
      <div
        style={{
          overflowX: "auto",
          borderRadius: "6px",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
          border: "1px solid #ddd",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            background: "white",
            fontSize: "14px",
          }}
        >
          <thead style={{ background: "#e0e0e0" }}>
            <tr>
              <th
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 700,
                  color: "#000",
                  width: "60px",
                  borderBottom: "2px solid #bbb",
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
                  color: "#000",
                  borderBottom: "2px solid #bbb",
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
                  color: "#000",
                  borderBottom: "2px solid #bbb",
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
                  color: "#000",
                  borderBottom: "2px solid #bbb",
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
                  color: "#000",
                  width: "300px",
                  borderBottom: "2px solid #bbb",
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
                    padding: "30px",
                    color: "#666",
                    fontStyle: "italic",
                    background: "#fafafa",
                  }}
                >
                  Nema pronađenih skladišta
                </td>
              </tr>
            ) : (
              filteredAndSortedWarehouses.map((warehouse) => (
                <tr
                  key={warehouse.id}
                  style={{ borderBottom: "1px solid #e0e0e0", background: "white" }}
                >
                  <td
                    style={{
                      padding: "12px 16px",
                      color: "#222",
                      fontWeight: 600,
                    }}
                  >
                    {warehouse.id}
                  </td>
                  <td style={{ padding: "12px 16px", color: "#222" }}>
                    {warehouse.naziv}
                  </td>
                  <td style={{ padding: "12px 16px", color: "#555" }}>
                    {warehouse.lokacija}
                  </td>
                  <td style={{ padding: "12px 16px", color: "#222", fontWeight: 600 }}>
                    {warehouse.maksimalanBrojAmbalaza}
                  </td>
                  <td style={{ padding: "12px 16px", textAlign: "center" }}>
                    <div
                      style={{
                        display: "flex",
                        gap: "5px",
                        justifyContent: "center",
                        flexWrap: "wrap",
                      }}
                    >
                      {onView && (
                        <button
                          onClick={() => onView(warehouse)}
                          style={{
                            padding: "6px 12px",
                            fontSize: "12px",
                            background: "#1976d2",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontWeight: 600,
                          }}
                          title="Prikaži detalje"
                        >
                          📄 Detalji
                        </button>
                      )}

                      {onCheckCapacity && (
                        <button
                          onClick={() => onCheckCapacity(warehouse.id)}
                          style={{
                            padding: "6px 12px",
                            fontSize: "12px",
                            background: "#9c27b0",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontWeight: 600,
                          }}
                          title="Proveri kapacitet"
                        >
                          📊 Kapacitet
                        </button>
                      )}

                      {onEdit && (
                        <button
                          onClick={() => onEdit(warehouse)}
                          style={{
                            padding: "6px 12px",
                            fontSize: "12px",
                            background: "#f57c00",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontWeight: 600,
                          }}
                          title="Izmeni skladište"
                        >
                          ✏️ Izmeni
                        </button>
                      )}

                      {onDelete && (
                        <button
                          onClick={() => onDelete(warehouse.id)}
                          style={{
                            padding: "6px 12px",
                            fontSize: "12px",
                            background: "#d32f2f",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontWeight: 600,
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