import React, { useMemo, useState } from "react";
import { WarehouseDTO } from "../../models/storage/WarehouseDTO";
import { PackageDTO } from "../../models/storage/PackageDTO";

interface WarehouseListProps {
  warehouses: WarehouseDTO[];
  packages: PackageDTO[];
  isLoading?: boolean;
  onView?: (warehouse: WarehouseDTO) => void;
  onEdit?: (warehouse: WarehouseDTO) => void;
  onDelete?: (id: number) => void;
}

export const WarehouseList: React.FC<WarehouseListProps> = ({
  warehouses,
  packages,
  isLoading,
  onView,
  onEdit,
  onDelete,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"naziv" | "lokacija" | "kapacitet">("naziv");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Računanje broja ambalaža po skladištu
  const warehouseCapacities = useMemo(() => {
    const capacities: Record<number, number> = {};
    packages.forEach(pkg => {
      capacities[pkg.skladisteId] = (capacities[pkg.skladisteId] || 0) + 1;
    });
    return capacities;
  }, [packages]);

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

  // Funkcija za boju kapaciteta
  const getCapacityColor = (current: number, max: number) => {
    const percentage = (current / max) * 100;
    if (percentage >= 90) return "#ef5350"; // Crvena
    if (percentage >= 70) return "#ffa726"; // Narandžasta
    return "#66bb6a"; // Zelena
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
                  textAlign: "left",
                  fontWeight: 700,
                  width: "160px",
                }}
              >
                Kapacitet
              </th>
              <th
                style={{
                  padding: "12px 16px",
                  textAlign: "center",
                  fontWeight: 700,
                  width: "220px",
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
                  colSpan={6}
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
              filteredAndSortedWarehouses.map((warehouse, index) => {
                const currentCount = warehouseCapacities[warehouse.id] || 0;
                const maxCount = warehouse.maksimalanBrojAmbalaza;
                const availableCapacity = maxCount - currentCount;
                const percentage = (currentCount / maxCount) * 100;

                return (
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
                      <div>
                        <div
                          style={{
                            fontSize: "14px",
                            fontWeight: 600,
                            color: getCapacityColor(currentCount, maxCount),
                            marginBottom: "4px",
                          }}
                        >
                          {currentCount} / {maxCount}
                        </div>
                        <div
                          style={{
                            width: "100%",
                            height: "6px",
                            backgroundColor: "rgba(255, 255, 255, 0.1)",
                            borderRadius: "3px",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${percentage}%`,
                              height: "100%",
                              backgroundColor: getCapacityColor(currentCount, maxCount),
                              transition: "width 0.3s ease",
                            }}
                          />
                        </div>
                        <div
                          style={{
                            fontSize: "11px",
                            opacity: 0.7,
                            marginTop: "2px",
                          }}
                        >
                          Slobodno: {availableCapacity}
                        </div>
                      </div>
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
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};