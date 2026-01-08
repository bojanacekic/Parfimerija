import React, { useMemo, useState } from "react";
import { PackageDTO } from "../../models/storage/PackageDTO";
import { PackageStatus } from "../../enums/PackageStatus";

interface PackageListProps {
  packages: PackageDTO[];
  isLoading?: boolean;
  onView?: (pkg: PackageDTO) => void;
  onEdit?: (pkg: PackageDTO) => void;
  onDelete?: (id: number) => void;
}

export const PackageList: React.FC<PackageListProps> = ({
  packages,
  isLoading,
  onView,
  onEdit,
  onDelete,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<PackageStatus | "ALL">("ALL");
  const [sortBy, setSortBy] = useState<"id" | "naziv" | "status">("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const filteredAndSortedPackages = useMemo(() => {
    let filtered = packages;

    if (filterStatus !== "ALL") {
      filtered = filtered.filter((p) => p.status === filterStatus);
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.naziv.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.adresaPosiljaoca.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return [...filtered].sort((a, b) => {
      let comparison = 0;

      if (sortBy === "id") {
        comparison = a.id - b.id;
      } else if (sortBy === "naziv") {
        comparison = a.naziv.localeCompare(b.naziv);
      } else if (sortBy === "status") {
        comparison = a.status.localeCompare(b.status);
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });
  }, [packages, searchTerm, filterStatus, sortBy, sortOrder]);

  const toggleSort = (column: "id" | "naziv" | "status") => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("desc");
    }
  };

  const getStatusStyle = (status: PackageStatus): React.CSSProperties => {
    const baseStyle: React.CSSProperties = {
      display: "inline-block",
      padding: "4px 12px",
      borderRadius: "12px",
      fontSize: "12px",
      fontWeight: 600,
      textTransform: "uppercase",
    };

    switch (status) {
      case PackageStatus.SPAKOVAN:
        return { ...baseStyle, background: "#fff3e0", color: "#f57c00" };
      case PackageStatus.POSLAT:
        return { ...baseStyle, background: "#e8f5e9", color: "#2e7d32" };
      default:
        return baseStyle;
    }
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: "center", padding: "40px", color: "#333" }}>
        Učitavanje ambalažа...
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
          <h3 style={{ margin: 0, color: "#222" }}>Ambalaže</h3>
          <div
            style={{
              display: "flex",
              gap: "15px",
              marginTop: "8px",
              fontSize: "14px",
            }}
          >
            <span style={{ color: "#444" }}>
              Ukupno: <strong>{packages.length}</strong>
            </span>
            <span style={{ color: "#f57c00", fontWeight: 600 }}>
              SPAKOVAN:{" "}
              {packages.filter((p) => p.status === PackageStatus.SPAKOVAN).length}
            </span>
            <span style={{ color: "#2e7d32", fontWeight: 600 }}>
              POSLAT:{" "}
              {packages.filter((p) => p.status === PackageStatus.POSLAT).length}
            </span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div
        style={{
          display: "flex",
          gap: "15px",
          marginBottom: "15px",
          padding: "15px",
          background: "#f0f0f0",
          borderRadius: "6px",
        }}
      >
        <div>
          <label
            style={{
              marginRight: "8px",
              fontWeight: 600,
              color: "#222",
              fontSize: "14px",
            }}
          >
            Status:
          </label>
          <select
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value as PackageStatus | "ALL")
            }
            style={{
              padding: "8px 12px",
              fontSize: "14px",
              color: "#222",
              background: "white",
              border: "2px solid #ccc",
              borderRadius: "4px",
            }}
          >
            <option value="ALL">Svi</option>
            <option value={PackageStatus.SPAKOVAN}>SPAKOVAN</option>
            <option value={PackageStatus.POSLAT}>POSLAT</option>
          </select>
        </div>

        <div style={{ flex: 1 }}>
          <label
            style={{
              marginRight: "8px",
              fontWeight: 600,
              color: "#222",
              fontSize: "14px",
            }}
          >
            Pretraga:
          </label>
          <input
            type="text"
            placeholder="Pretraži po nazivu ili adresi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%",
              padding: "8px 12px",
              fontSize: "14px",
              color: "#222",
              background: "white",
              border: "2px solid #ccc",
              borderRadius: "4px",
            }}
          />
        </div>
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
                onClick={() => toggleSort("id")}
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 700,
                  cursor: "pointer",
                  color: "#000",
                  width: "60px",
                  borderBottom: "2px solid #bbb",
                }}
              >
                ID {sortBy === "id" && (sortOrder === "asc" ? "↑" : "↓")}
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
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 700,
                  color: "#000",
                  borderBottom: "2px solid #bbb",
                }}
              >
                Adresa pošiljaoca
              </th>
              <th
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 700,
                  color: "#000",
                  width: "100px",
                  borderBottom: "2px solid #bbb",
                }}
              >
                Skladište ID
              </th>
              <th
                onClick={() => toggleSort("status")}
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 700,
                  cursor: "pointer",
                  color: "#000",
                  width: "120px",
                  borderBottom: "2px solid #bbb",
                }}
              >
                Status {sortBy === "status" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th
                style={{
                  padding: "12px 16px",
                  textAlign: "center",
                  fontWeight: 700,
                  color: "#000",
                  width: "200px",
                  borderBottom: "2px solid #bbb",
                }}
              >
                Akcije
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedPackages.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    textAlign: "center",
                    padding: "30px",
                    color: "#666",
                    fontStyle: "italic",
                    background: "#fafafa",
                  }}
                >
                  Nema pronađenih ambalažа
                </td>
              </tr>
            ) : (
              filteredAndSortedPackages.map((pkg) => (
                <tr
                  key={pkg.id}
                  style={{
                    borderBottom: "1px solid #e0e0e0",
                    background: "white",
                  }}
                >
                  <td
                    style={{
                      padding: "12px 16px",
                      color: "#222",
                      fontWeight: 600,
                    }}
                  >
                    {pkg.id}
                  </td>
                  <td style={{ padding: "12px 16px", color: "#222" }}>
                    {pkg.naziv}
                  </td>
                  <td style={{ padding: "12px 16px", color: "#555" }}>
                    {pkg.adresaPosiljaoca.length > 40
                      ? `${pkg.adresaPosiljaoca.substring(0, 40)}...`
                      : pkg.adresaPosiljaoca}
                  </td>
                  <td
                    style={{
                      padding: "12px 16px",
                      color: "#222",
                      fontWeight: 600,
                    }}
                  >
                    {pkg.skladisteId}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={getStatusStyle(pkg.status)}>{pkg.status}</span>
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
                          onClick={() => onView(pkg)}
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

                      {onEdit && (
                        <button
                          onClick={() => onEdit(pkg)}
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
                          title="Izmeni ambalažu"
                        >
                          ✏️ Izmeni
                        </button>
                      )}

                      {onDelete && (
                        <button
                          onClick={() => onDelete(pkg.id)}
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
                          title="Obriši ambalažu"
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