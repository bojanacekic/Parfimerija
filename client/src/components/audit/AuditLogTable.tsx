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
      padding: "3px 10px",
      borderRadius: "10px",
      fontSize: "11px",
      fontWeight: 600,
      textTransform: "uppercase"
    };

    switch (type) {
      case AuditLogType.INFO:
        return { ...baseStyle, background: "#e3f2fd", color: "#1976d2" };
      case AuditLogType.WARNING:
        return { ...baseStyle, background: "#fff3e0", color: "#f57c00" };
      case AuditLogType.ERROR:
        return { ...baseStyle, background: "#ffebee", color: "#d32f2f" };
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
    return <div style={{ textAlign: "center", padding: "40px", color: "#333" }}>Učitavanje događaja...</div>;
  }

  return (
    <div style={{ padding: "20px", maxWidth: "1600px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px", paddingBottom: "12px", borderBottom: "2px solid #ddd" }}>
        <div>
          <h2 style={{ margin: 0, color: "#222" }}>Evidencija događaja</h2>
          <div style={{ display: "flex", gap: "15px", marginTop: "8px", fontSize: "14px" }}>
            <span style={{ color: "#444" }}>Ukupno: <strong>{logs.length}</strong></span>
            <span style={{ color: "#1565c0", fontWeight: 600 }}>INFO: {logs.filter(l => l.type === AuditLogType.INFO).length}</span>
            <span style={{ color: "#e65100", fontWeight: 600 }}>WARNING: {logs.filter(l => l.type === AuditLogType.WARNING).length}</span>
            <span style={{ color: "#c62828", fontWeight: 600 }}>ERROR: {logs.filter(l => l.type === AuditLogType.ERROR).length}</span>
          </div>
        </div>
        
        {onBack && (
          <button 
            onClick={onBack}
            className="btn btn-ghost"
            style={{ padding: "8px 16px", fontSize: "14px", color: "#222", fontWeight: 600, border: "1px solid #ddd" }}
          >
            ← Nazad
          </button>
        )}
      </div>

      {/* Filteri */}
      <div style={{ display: "flex", gap: "15px", marginBottom: "15px", padding: "15px", background: "#f0f0f0", borderRadius: "6px" }}>
        <div>
          <label style={{ marginRight: "8px", fontWeight: 600, color: "#222", fontSize: "14px" }}>Tip:</label>
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value as AuditLogType | "ALL")}
            style={{ padding: "8px 12px", fontSize: "14px", color: "#222", background: "white", border: "2px solid #ccc", borderRadius: "4px" }}
          >
            <option value="ALL" style={{ color: "#222" }}>Svi</option>
            <option value={AuditLogType.INFO} style={{ color: "#222" }}>INFO</option>
            <option value={AuditLogType.WARNING} style={{ color: "#222" }}>WARNING</option>
            <option value={AuditLogType.ERROR} style={{ color: "#222" }}>ERROR</option>
          </select>
        </div>

        <div style={{ flex: 1 }}>
          <label style={{ marginRight: "8px", fontWeight: 600, color: "#222", fontSize: "14px" }}>Pretraga:</label>
          <input
            type="text"
            placeholder="Pretraži po opisu..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", fontSize: "14px", color: "#222", background: "white", border: "2px solid #ccc", borderRadius: "4px" }}
          />
        </div>
      </div>

      {/* Tabela */}
      <div style={{ overflowX: "auto", borderRadius: "6px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)", border: "1px solid #ddd" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", background: "white", fontSize: "14px" }}>
          <thead style={{ background: "#e0e0e0" }}>
            <tr>
              <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: "#000", width: "60px", borderBottom: "2px solid #bbb" }}>ID</th>
              <th 
                onClick={() => toggleSort("type")} 
                style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, cursor: "pointer", color: "#000", width: "100px", borderBottom: "2px solid #bbb" }}
              >
                Tip {sortBy === "type" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: "#000", borderBottom: "2px solid #bbb" }}>Opis</th>
              <th 
                onClick={() => toggleSort("date")} 
                style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, cursor: "pointer", color: "#000", width: "180px", borderBottom: "2px solid #bbb" }}
              >
                Datum i vreme {sortBy === "date" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th style={{ padding: "12px 16px", textAlign: "center", fontWeight: 700, color: "#000", width: "200px", borderBottom: "2px solid #bbb" }}>Akcije</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedLogs.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "30px", color: "#666", fontStyle: "italic", background: "#fafafa" }}>
                  Nema pronađenih događaja
                </td>
              </tr>
            ) : (
              filteredAndSortedLogs.map((log) => (
                <tr key={log.id} style={{ borderBottom: "1px solid #e0e0e0", background: "white" }}>
                  <td style={{ padding: "12px 16px", color: "#222", fontWeight: 600 }}>{log.id}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={getTypeStyle(log.type)}>{log.type}</span>
                  </td>
                  <td style={{ padding: "12px 16px", color: "#222" }}>
                    {log.description.length > 60 
                      ? `${log.description.substring(0, 60)}...` 
                      : log.description}
                  </td>
                  <td style={{ padding: "12px 16px", whiteSpace: "nowrap", color: "#555", fontSize: "13px" }}>
                    {formatDate(log.createdAt)}
                  </td>
                  <td style={{ padding: "12px 16px", textAlign: "center" }}>
                    <div style={{ display: "flex", gap: "5px", justifyContent: "center", flexWrap: "wrap" }}>
                      <button 
                        onClick={() => setSelectedLog(log)}
                        style={{ 
                          padding: "6px 12px", 
                          fontSize: "12px", 
                          background: "#1976d2", 
                          color: "white", 
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontWeight: 600
                        }}
                        title="Prikaži detalje"
                      >
                        📄 Detalji
                      </button>
                      
                      {onUpdate && (
                        <button 
                          onClick={() => handleEditClick(log)}
                          style={{ 
                            padding: "6px 12px", 
                            fontSize: "12px", 
                            background: "#f57c00", 
                            color: "white", 
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontWeight: 600
                          }}
                          title="Izmeni događaj"
                        >
                          ✏️ Izmeni
                        </button>
                      )}
                      
                      {onDelete && (
                        <button 
                          onClick={() => onDelete(log.id)}
                          style={{ 
                            padding: "6px 12px", 
                            fontSize: "12px", 
                            background: "#d32f2f", 
                            color: "white", 
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontWeight: 600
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

      {/* Modal za DETALJE */}
      {selectedLog && (
        <div 
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000
          }}
          onClick={() => setSelectedLog(null)}
        >
          <div 
            style={{ 
              width: "600px", 
              maxWidth: "90%", 
              background: "white",
              borderRadius: "8px",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
              border: "2px solid #ddd"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ 
              background: "#1976d2", 
              padding: "15px 20px", 
              borderTopLeftRadius: "6px", 
              borderTopRightRadius: "6px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <span style={{ color: "white", fontWeight: 700, fontSize: "16px" }}>
                Detalji događaja #{selectedLog.id}
              </span>
              <button 
                onClick={() => setSelectedLog(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "white",
                  fontSize: "20px",
                  cursor: "pointer",
                  padding: "0 5px"
                }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: "20px", background: "white" }}>
              <div style={{ marginBottom: "15px" }}>
                <strong style={{ color: "#222", fontSize: "14px" }}>Tip:</strong>
                <div style={{ marginTop: "5px" }}>
                  <span style={getTypeStyle(selectedLog.type)}>{selectedLog.type}</span>
                </div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <strong style={{ color: "#222", fontSize: "14px" }}>Datum i vreme:</strong>
                <div style={{ marginTop: "5px", color: "#444" }}>
                  {formatDate(selectedLog.createdAt)}
                </div>
              </div>

              <div>
                <strong style={{ color: "#222", fontSize: "14px" }}>Opis:</strong>
                <div 
                  style={{ 
                    marginTop: "5px", 
                    padding: "12px", 
                    background: "#f5f5f5", 
                    borderRadius: "4px",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    color: "#222",
                    border: "1px solid #ddd"
                  }}
                >
                  {selectedLog.description}
                </div>
              </div>

              <div style={{ marginTop: "20px", textAlign: "right" }}>
                <button 
                  onClick={() => setSelectedLog(null)}
                  style={{
                    background: "#1976d2",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: 600
                  }}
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
            background: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000
          }}
          onClick={() => !isSubmitting && setEditingLog(null)}
        >
          <div 
            style={{ 
              width: "600px", 
              maxWidth: "90%", 
              background: "white",
              borderRadius: "8px",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
              border: "2px solid #ddd"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ 
              background: "#f57c00", 
              padding: "15px 20px", 
              borderTopLeftRadius: "6px", 
              borderTopRightRadius: "6px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <span style={{ color: "white", fontWeight: 700, fontSize: "16px" }}>
                Izmeni događaj #{editingLog.id}
              </span>
              <button 
                onClick={() => !isSubmitting && setEditingLog(null)}
                disabled={isSubmitting}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "white",
                  fontSize: "20px",
                  cursor: isSubmitting ? "not-allowed" : "pointer",
                  padding: "0 5px",
                  opacity: isSubmitting ? 0.5 : 1
                }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: "20px", background: "white" }}>
              <div style={{ marginBottom: "15px" }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "8px", 
                  fontWeight: 700, 
                  color: "#222",
                  fontSize: "14px"
                }}>
                  Tip:
                </label>
                <select 
                  value={editFormData.type || AuditLogType.INFO}
                  onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value as AuditLogType })}
                  style={{ 
                    width: "100%", 
                    padding: "10px 12px", 
                    fontSize: "14px", 
                    color: "#222",
                    background: "white",
                    border: "2px solid #ccc", 
                    borderRadius: "4px",
                    fontWeight: 600
                  }}
                  disabled={isSubmitting}
                >
                  <option value={AuditLogType.INFO}>INFO</option>
                  <option value={AuditLogType.WARNING}>WARNING</option>
                  <option value={AuditLogType.ERROR}>ERROR</option>
                </select>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label style={{ 
                  display: "block", 
                  marginBottom: "8px", 
                  fontWeight: 700, 
                  color: "#222",
                  fontSize: "14px"
                }}>
                  Opis:
                </label>
                <textarea 
                  value={editFormData.description || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  style={{ 
                    width: "100%", 
                    minHeight: "150px",
                    padding: "10px 12px", 
                    fontSize: "14px", 
                    color: "#222",
                    background: "white",
                    border: "2px solid #ccc", 
                    borderRadius: "4px",
                    fontFamily: "inherit",
                    resize: "vertical"
                  }}
                  disabled={isSubmitting}
                  placeholder="Unesite opis događaja..."
                />
              </div>

              <div style={{ marginTop: "20px", display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button 
                  onClick={() => setEditingLog(null)}
                  disabled={isSubmitting}
                  style={{
                    background: "#e0e0e0",
                    color: "#222",
                    border: "2px solid #bbb",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor: isSubmitting ? "not-allowed" : "pointer",
                    fontWeight: 600,
                    opacity: isSubmitting ? 0.5 : 1
                  }}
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
                  style={{
                    background: isSubmitting || !editFormData.description?.trim() ? "#ccc" : "#4caf50",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor: isSubmitting || !editFormData.description?.trim() ? "not-allowed" : "pointer",
                    fontWeight: 600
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