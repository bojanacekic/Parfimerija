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
      borderRadius: "4px",
      fontSize: "12px",
      fontWeight: 600,
      textTransform: "uppercase",
    };

    switch (status) {
      case PackageStatus.SPAKOVAN:
        return { ...baseStyle, background: "rgba(255, 152, 0, 0.2)", color: "#ffa726" };
      case PackageStatus.POSLAT:
        return { ...baseStyle, background: "rgba(76, 175, 80, 0.2)", color: "#66bb6a" };
      default:
        return baseStyle;
    }
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <div className="spinner"></div>
        <p style={{ marginTop: 10 }}>Učitavanje ambalaža...</p>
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
        <h3 style={{ margin: 0 }}>Ambalaže</h3>
        <div
          style={{
            display: "flex",
            gap: "20px",
            marginTop: "10px",
            fontSize: "14px",
          }}
        >
          <span>
            Ukupno: <strong>{packages.length}</strong>
          </span>
          <span style={{ color: "#ffa726" }}>
            SPAKOVAN:{" "}
            <strong>
              {packages.filter((p) => p.status === PackageStatus.SPAKOVAN).length}
            </strong>
          </span>
          <span style={{ color: "#66bb6a" }}>
            POSLAT:{" "}
            <strong>
              {packages.filter((p) => p.status === PackageStatus.POSLAT).length}
            </strong>
          </span>
        </div>
      </div>

      {/* Filters */}
      <div style={{ padding: "20px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}>
        <div style={{ display: "flex", gap: "16px", alignItems: "end" }}>
          <div style={{ flex: "0 0 200px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              Status:
            </label>
            <select
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(e.target.value as PackageStatus | "ALL")
              }
              style={{ width: "100%" }}
            >
              <option value="ALL">Svi</option>
              <option value={PackageStatus.SPAKOVAN}>SPAKOVAN</option>
              <option value={PackageStatus.POSLAT}>POSLAT</option>
            </select>
          </div>

          <div style={{ flex: 1 }}>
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
              placeholder="Pretraži po nazivu ili adresi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: "100%" }}
            />
          </div>
        </div>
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
                onClick={() => toggleSort("id")}
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 700,
                  cursor: "pointer",
                  width: "60px",
                  userSelect: "none",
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
                  userSelect: "none",
                }}
              >
                Naziv {sortBy === "naziv" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 700,
                }}
              >
                Adresa pošiljaoca
              </th>
              <th
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 700,
                  width: "100px",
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
                  width: "120px",
                  userSelect: "none",
                }}
              >
                Status {sortBy === "status" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th
                style={{
                  padding: "12px 16px",
                  textAlign: "center",
                  fontWeight: 700,
                  width: "240px",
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
                    padding: "40px",
                    opacity: 0.6,
                    fontStyle: "italic",
                  }}
                >
                  Nema pronađenih ambalaža
                </td>
              </tr>
            ) : (
              filteredAndSortedPackages.map((pkg, index) => (
                <tr
                  key={pkg.id}
                  style={{
                    borderBottom:
                      index < filteredAndSortedPackages.length - 1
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
                    {pkg.id}
                  </td>
                  <td style={{ padding: "12px 16px" }}>{pkg.naziv}</td>
                  <td style={{ padding: "12px 16px", opacity: 0.8 }}>
                    {pkg.adresaPosiljaoca.length > 40
                      ? `${pkg.adresaPosiljaoca.substring(0, 40)}...`
                      : pkg.adresaPosiljaoca}
                  </td>
                  <td
                    style={{
                      padding: "12px 16px",
                      fontWeight: 600,
                    }}
                  >
                    {pkg.skladisteId}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={getStatusStyle(pkg.status)}>{pkg.status}</span>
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
                          onClick={() => onView(pkg)}
                          className="btn btn-standard"
                          style={{ padding: "6px 12px", fontSize: "12px" }}
                          title="Prikaži detalje"
                        >
                          📄 Detalji
                        </button>
                      )}

                      {onEdit && (
                        <button
                          onClick={() => onEdit(pkg)}
                          className="btn btn-standard"
                          style={{ padding: "6px 12px", fontSize: "12px" }}
                          title="Izmeni ambalažu"
                        >
                          ✏️ Izmeni
                        </button>
                      )}

                      {onDelete && (
                        <button
                          onClick={() => onDelete(pkg.id)}
                          className="btn btn-standard"
                          style={{
                            padding: "6px 12px",
                            fontSize: "12px",
                            color: "#ef5350",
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