import React, { useState, useMemo } from "react";
import { AuditLogType } from "../../enums/AuditLogType";
import { AuditLogDTO } from "../../models/audit/AuditLogDTO";
import { UpdateAuditLogDTO } from "../../models/audit/UpdateAuditLogDTO";

interface AuditLogTableProps {
  logs: AuditLogDTO[];
  isLoading?: boolean;
  onBack?: () => void;
  onDelete?: (id: number) => void;
  onUpdate?: (id: number, data: UpdateAuditLogDTO) => Promise<void>;
}

export const AuditLogTable: React.FC<AuditLogTableProps> = ({ 
  logs, 
  isLoading, 
  onBack, 
  onDelete,
  onUpdate
}) => {
  const [filterType, setFilterType] = useState<AuditLogType | "ALL">("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "type">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedLog, setSelectedLog] = useState<AuditLogDTO | null>(null);
  const [editingLog, setEditingLog] = useState<AuditLogDTO | null>(null);
  const [editFormData, setEditFormData] = useState<UpdateAuditLogDTO>({ 
    type: AuditLogType.INFO, 
    description: "" 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredAndSortedLogs = useMemo(() => {
    let filtered = logs;

    if (filterType !== "ALL") {
      filtered = filtered.filter(log => log.type === filterType);
    }

    if (searchTerm) {
      filtered = filtered.filter(log =>
        log.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return [...filtered].sort((a, b) => {
      if (sortBy === "date") {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
      } else {
        const comparison = a.type.localeCompare(b.type);
        return sortOrder === "asc" ? comparison : -comparison;
      }
    });
  }, [logs, filterType, searchTerm, sortBy, sortOrder]);

  const getTypeStyle = (type: AuditLogType): React.CSSProperties => {
    const baseStyle: React.CSSProperties = {
      display: "inline-block",
      padding: "4px 12px",
      borderRadius: "4px",
      fontSize: "12px",
      fontWeight: 600,
      textTransform: "uppercase"
    };

    switch (type) {
      case AuditLogType.INFO:
        return { ...baseStyle, background: "rgba(33, 150, 243, 0.2)", color: "#42a5f5" };
      case AuditLogType.WARNING:
        return { ...baseStyle, background: "rgba(255, 152, 0, 0.2)", color: "#ffa726" };
      case AuditLogType.ERROR:
        return { ...baseStyle, background: "rgba(244, 67, 54, 0.2)", color: "#ef5350" };
      default:
        return baseStyle;
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString("sr-RS", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  };

  const toggleSort = (column: "date" | "type") => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("desc");
    }
  };

  const handleEditClick = (log: AuditLogDTO) => {
    setEditingLog(log);
    setEditFormData({
      type: log.type || AuditLogType.INFO,
      description: log.description || ""
    });
  };

  const handleSaveEdit = async () => {
    if (!editingLog || !onUpdate) return;

    setIsSubmitting(true);
    try {
      await onUpdate(editingLog.id, editFormData);
      setEditingLog(null);
    } catch (error) {
      // Error se handleuje u parent komponenti
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <div className="spinner"></div>
        <p style={{ marginTop: 10 }}>Učitavanje događaja...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "30px" }}>
      {/* Header */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        marginBottom: "20px" 
      }}>
        <div>
          <h1 style={{ margin: 0 }}>Evidencija događaja</h1>
          <div style={{ display: "flex", gap: "20px", marginTop: "10px", fontSize: "14px" }}>
            <span>Ukupno: <strong>{logs.length}</strong></span>
            <span style={{ color: "#42a5f5" }}>INFO: <strong>{logs.filter(l => l.type === AuditLogType.INFO).length}</strong></span>
            <span style={{ color: "#ffa726" }}>WARNING: <strong>{logs.filter(l => l.type === AuditLogType.WARNING).length}</strong></span>
            <span style={{ color: "#ef5350" }}>ERROR: <strong>{logs.filter(l => l.type === AuditLogType.ERROR).length}</strong></span>
          </div>
        </div>
        
        {onBack && (
          <button 
            onClick={onBack}
            className="btn btn-ghost"
          >
            ← Nazad
          </button>
        )}
      </div>

      {/* Filteri */}
      <div className="card" style={{ padding: "16px", marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "16px", alignItems: "end" }}>
          <div style={{ flex: "0 0 200px" }}>
            <label style={{ 
              display: "block", 
              marginBottom: "6px", 
              fontSize: "14px", 
              fontWeight: 600 
            }}>
              Tip:
            </label>
            <select 
              value={filterType} 
              onChange={(e) => setFilterType(e.target.value as AuditLogType | "ALL")}
              style={{ width: "100%" }}
            >
              <option value="ALL">Svi</option>
              <option value={AuditLogType.INFO}>INFO</option>
              <option value={AuditLogType.WARNING}>WARNING</option>
              <option value={AuditLogType.ERROR}>ERROR</option>
            </select>
          </div>

          <div style={{ flex: 1 }}>
            <label style={{ 
              display: "block", 
              marginBottom: "6px", 
              fontSize: "14px", 
              fontWeight: 600 
            }}>
              Pretraga:
            </label>
            <input
              type="text"
              placeholder="Pretraži po opisu..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: "100%" }}
            />
          </div>
        </div>
      </div>

      {/* Tabela */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ 
            width: "100%", 
            borderCollapse: "collapse",
            fontSize: "14px"
          }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}>
                <th style={{ 
                  padding: "12px 16px", 
                  textAlign: "left", 
                  fontWeight: 700,
                  width: "60px"
                }}>
                  ID
                </th>
                <th 
                  onClick={() => toggleSort("type")} 
                  style={{ 
                    padding: "12px 16px", 
                    textAlign: "left", 
                    fontWeight: 700,
                    cursor: "pointer",
                    width: "120px",
                    userSelect: "none"
                  }}
                >
                  Tip {sortBy === "type" && (sortOrder === "asc" ? "↑" : "↓")}
                </th>
                <th style={{ 
                  padding: "12px 16px", 
                  textAlign: "left", 
                  fontWeight: 700
                }}>
                  Opis
                </th>
                <th 
                  onClick={() => toggleSort("date")} 
                  style={{ 
                    padding: "12px 16px", 
                    textAlign: "left", 
                    fontWeight: 700,
                    cursor: "pointer",
                    width: "180px",
                    userSelect: "none"
                  }}
                >
                  Datum i vreme {sortBy === "date" && (sortOrder === "asc" ? "↑" : "↓")}
                </th>
                <th style={{ 
                  padding: "12px 16px", 
                  textAlign: "center", 
                  fontWeight: 700,
                  width: "240px"
                }}>
                  Akcije
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedLogs.length === 0 ? (
                <tr>
                  <td 
                    colSpan={5} 
                    style={{ 
                      textAlign: "center", 
                      padding: "40px",
                      opacity: 0.6,
                      fontStyle: "italic"
                    }}
                  >
                    Nema pronađenih događaja
                  </td>
                </tr>
              ) : (
                filteredAndSortedLogs.map((log, index) => (
                  <tr 
                    key={log.id} 
                    style={{ 
                      borderBottom: index < filteredAndSortedLogs.length - 1 
                        ? "1px solid rgba(255, 255, 255, 0.05)" 
                        : "none"
                    }}
                  >
                    <td style={{ padding: "12px 16px", fontWeight: 600 }}>
                      {log.id}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={getTypeStyle(log.type)}>{log.type}</span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      {log.description.length > 80 
                        ? `${log.description.substring(0, 80)}...` 
                        : log.description}
                    </td>
                    <td style={{ 
                      padding: "12px 16px", 
                      whiteSpace: "nowrap",
                      opacity: 0.8,
                      fontSize: "13px"
                    }}>
                      {formatDate(log.createdAt)}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ 
                        display: "flex", 
                        gap: "6px", 
                        justifyContent: "center",
                        flexWrap: "wrap"
                      }}>
                        <button 
                          onClick={() => setSelectedLog(log)}
                          className="btn btn-standard"
                          style={{ padding: "6px 12px", fontSize: "12px" }}
                          title="Prikaži detalje"
                        >
                          📄 Detalji
                        </button>
                        
                        {onUpdate && (
                          <button 
                            onClick={() => handleEditClick(log)}
                            className="btn btn-standard"
                            style={{ padding: "6px 12px", fontSize: "12px" }}
                            title="Izmeni događaj"
                          >
                            ✏️ Izmeni
                          </button>
                        )}
                        
                        {onDelete && (
                          <button 
                            onClick={() => onDelete(log.id)}
                            className="btn btn-standard"
                            style={{ 
                              padding: "6px 12px", 
                              fontSize: "12px",
                              color: "#ef5350"
                            }}
                            title="Obriši događaj"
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

      {/* Modal za DETALJE */}
      {selectedLog && (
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
            zIndex: 1000
          }}
          onClick={() => setSelectedLog(null)}
        >
          <div 
            className="card"
            style={{ 
              width: "600px", 
              maxWidth: "90%",
              padding: 0
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ 
              padding: "16px 20px",
              borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <h3 style={{ margin: 0 }}>
                Detalji događaja #{selectedLog.id}
              </h3>
              <button 
                onClick={() => setSelectedLog(null)}
                className="btn btn-ghost"
                style={{ padding: "4px 12px" }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "16px" }}>
                <strong style={{ display: "block", marginBottom: "6px" }}>Tip:</strong>
                <span style={getTypeStyle(selectedLog.type)}>{selectedLog.type}</span>
              </div>

              <div style={{ marginBottom: "16px" }}>
                <strong style={{ display: "block", marginBottom: "6px" }}>Datum i vreme:</strong>
                <div style={{ opacity: 0.8 }}>
                  {formatDate(selectedLog.createdAt)}
                </div>
              </div>

              <div>
                <strong style={{ display: "block", marginBottom: "6px" }}>Opis:</strong>
                <div 
                  style={{ 
                    padding: "12px", 
                    background: "rgba(255, 255, 255, 0.03)",
                    borderRadius: "4px",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    border: "1px solid rgba(255, 255, 255, 0.1)"
                  }}
                >
                  {selectedLog.description}
                </div>
              </div>

              <div style={{ marginTop: "20px", textAlign: "right" }}>
                <button 
                  onClick={() => setSelectedLog(null)}
                  className="btn btn-accent"
                >
                  Zatvori
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal za EDIT */}
      {editingLog && (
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
            zIndex: 1000
          }}
          onClick={() => !isSubmitting && setEditingLog(null)}
        >
          <div 
            className="card"
            style={{ 
              width: "600px", 
              maxWidth: "90%",
              padding: 0
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ 
              padding: "16px 20px",
              borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <h3 style={{ margin: 0 }}>
                Izmeni događaj #{editingLog.id}
              </h3>
              <button 
                onClick={() => !isSubmitting && setEditingLog(null)}
                disabled={isSubmitting}
                className="btn btn-ghost"
                style={{ 
                  padding: "4px 12px",
                  opacity: isSubmitting ? 0.5 : 1
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "6px",
                  fontSize: "14px",
                  fontWeight: 600
                }}>
                  Tip:
                </label>
                <select 
                  value={editFormData.type || AuditLogType.INFO}
                  onChange={(e) => setEditFormData({ 
                    ...editFormData, 
                    type: e.target.value as AuditLogType 
                  })}
                  style={{ width: "100%" }}
                  disabled={isSubmitting}
                >
                  <option value={AuditLogType.INFO}>INFO</option>
                  <option value={AuditLogType.WARNING}>WARNING</option>
                  <option value={AuditLogType.ERROR}>ERROR</option>
                </select>
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "6px",
                  fontSize: "14px",
                  fontWeight: 600
                }}>
                  Opis:
                </label>
                <textarea 
                  value={editFormData.description || ""}
                  onChange={(e) => setEditFormData({ 
                    ...editFormData, 
                    description: e.target.value 
                  })}
                  style={{ 
                    width: "100%", 
                    minHeight: "150px",
                    resize: "vertical"
                  }}
                  disabled={isSubmitting}
                  placeholder="Unesite opis događaja..."
                />
              </div>

              <div style={{ 
                display: "flex", 
                justifyContent: "flex-end", 
                gap: "10px",
                marginTop: "20px"
              }}>
                <button 
                  onClick={() => setEditingLog(null)}
                  disabled={isSubmitting}
                  className="btn btn-ghost"
                  style={{ opacity: isSubmitting ? 0.5 : 1 }}
                >
                  Otkaži
                </button>
                <button 
                  onClick={handleSaveEdit}
                  disabled={
                    isSubmitting || 
                    !editFormData.type || 
                    !editFormData.description || 
                    !editFormData.description?.trim()
                  }
                  className="btn btn-accent"
                  style={{
                    opacity: (isSubmitting || !editFormData.description?.trim()) ? 0.5 : 1
                  }}
                >
                  {isSubmitting ? "Čuvanje..." : "Sačuvaj"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};