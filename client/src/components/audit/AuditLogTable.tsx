import React, { useState, useMemo } from "react";
import { AuditLogType } from "../../enums/AuditLogType";
import { AuditLogDTO } from "../../models/audit/AuditLogDTO";

interface AuditLogTableProps {
  logs: AuditLogDTO[];
  isLoading?: boolean;
  onBack?: () => void;
  onDelete?: (id: number) => void; 
}

export const AuditLogTable: React.FC<AuditLogTableProps> = ({ logs, isLoading, onBack, onDelete }) => {
  const [filterType, setFilterType] = useState<AuditLogType | "ALL">("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "type">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedLog, setSelectedLog] = useState<AuditLogDTO | null>(null);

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

  if (isLoading) {
    return <div style={{ textAlign: "center", padding: "40px", color: "#333" }}>Učitavanje događaja...</div>;
  }

  return (
    <div style={{ padding: "20px", maxWidth: "1600px", margin: "0 auto" }}>
      {/* Header sa Nazad dugmetom */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px", paddingBottom: "12px", borderBottom: "2px solid #ddd" }}>
        <div>
          <h2 style={{ margin: 0, color: "#333" }}>Evidencija događaja</h2>
          <div style={{ display: "flex", gap: "15px", marginTop: "8px", fontSize: "14px" }}>
            <span style={{ color: "#555" }}>Ukupno: <strong>{logs.length}</strong></span>
            <span style={{ color: "#1976d2" }}>INFO: <strong>{logs.filter(l => l.type === AuditLogType.INFO).length}</strong></span>
            <span style={{ color: "#f57c00" }}>WARNING: <strong>{logs.filter(l => l.type === AuditLogType.WARNING).length}</strong></span>
            <span style={{ color: "#d32f2f" }}>ERROR: <strong>{logs.filter(l => l.type === AuditLogType.ERROR).length}</strong></span>
          </div>
        </div>
        
        {/* Nazad dugme - ISPRAVLJENO */}
{onBack && (
  <button 
    onClick={onBack}
    className="btn btn-ghost"
    style={{ padding: "6px 14px", fontSize: "14px", color: "#333", fontWeight: 600 }}
  >
    ← Nazad
  </button>
)}
      </div>

      {/* Filteri */}
      <div style={{ display: "flex", gap: "15px", marginBottom: "15px", padding: "12px", background: "#f9f9f9", borderRadius: "6px" }}>
        <div>
          <label style={{ marginRight: "8px", fontWeight: 600, color: "#333", fontSize: "14px" }}>Tip:</label>
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value as AuditLogType | "ALL")}
            style={{ padding: "6px 10px", fontSize: "14px", color: "#333", border: "1px solid #ddd" }}
          >
            <option value="ALL">Svi</option>
            <option value={AuditLogType.INFO}>INFO</option>
            <option value={AuditLogType.WARNING}>WARNING</option>
            <option value={AuditLogType.ERROR}>ERROR</option>
          </select>
        </div>

        <div style={{ flex: 1 }}>
          <label style={{ marginRight: "8px", fontWeight: 600, color: "#333", fontSize: "14px" }}>Pretraga:</label>
          <input
            type="text"
            placeholder="Pretraži po opisu..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: "100%", padding: "6px 10px", fontSize: "14px", color: "#333", border: "1px solid #ddd" }}
          />
        </div>
      </div>

      {/* Tabela */}
      <div style={{ overflowX: "auto", borderRadius: "6px", boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", background: "white", fontSize: "14px" }}>
          <thead style={{ background: "#f5f5f5" }}>
            <tr>
              <th style={{ padding: "10px 12px", textAlign: "left", fontWeight: 600, color: "#333", width: "60px" }}>ID</th>
              <th 
                onClick={() => toggleSort("type")} 
                style={{ padding: "10px 12px", textAlign: "left", fontWeight: 600, cursor: "pointer", color: "#333", width: "100px" }}
              >
                Tip {sortBy === "type" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th style={{ padding: "10px 12px", textAlign: "left", fontWeight: 600, color: "#333" }}>Opis</th>
              <th 
                onClick={() => toggleSort("date")} 
                style={{ padding: "10px 12px", textAlign: "left", fontWeight: 600, cursor: "pointer", color: "#333", width: "180px" }}
              >
                Datum i vreme {sortBy === "date" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th style={{ padding: "10px 12px", textAlign: "center", fontWeight: 600, color: "#333", width: "120px" }}>Akcije</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedLogs.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "30px", color: "#999", fontStyle: "italic" }}>
                  Nema pronađenih događaja
                </td>
              </tr>
            ) : (
              filteredAndSortedLogs.map((log) => (
                <tr key={log.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                  <td style={{ padding: "10px 12px", color: "#333" }}>{log.id}</td>
                  <td style={{ padding: "10px 12px" }}>
                    <span style={getTypeStyle(log.type)}>{log.type}</span>
                  </td>
                  <td style={{ padding: "10px 12px", color: "#333" }}>
                    {log.description.length > 60 
                      ? `${log.description.substring(0, 60)}...` 
                      : log.description}
                  </td>
                  <td style={{ padding: "10px 12px", whiteSpace: "nowrap", color: "#666", fontSize: "13px" }}>
                    {formatDate(log.createdAt)}
                  </td>
                 <td style={{ padding: "10px 12px", textAlign: "center" }}>
    <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
      <button 
        onClick={() => setSelectedLog(log)}
        className="btn btn-ghost"
        style={{ padding: "4px 10px", fontSize: "12px", color: "#1976d2", fontWeight: 600 }}
        title="Prikaži detalje"
      >
        📄 Detalji
      </button>
      
      {onDelete && (
        <button 
          onClick={() => onDelete(log.id)}
          className="btn btn-ghost"
          style={{ padding: "4px 10px", fontSize: "12px", color: "#d32f2f", fontWeight: 600 }}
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

      {/* Modal za prikaz kompletnog opisa */}
      {selectedLog && (
        <div 
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(206, 189, 189, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000
          }}
          onClick={() => setSelectedLog(null)}
        >
          <div 
            className="window"
            style={{ width: "600px", maxWidth: "90%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="titlebar">
              <div className="titlebar-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <rect x="2" y="2" width="12" height="12" rx="2" />
                </svg>
              </div>
              <span className="titlebar-title">Detalji događaja #{selectedLog.id}</span>
              <div className="titlebar-controls">
                <button 
                  className="titlebar-btn close" 
                  onClick={() => setSelectedLog(null)}
                  aria-label="Close"
                >
                  <svg width="10" height="10" viewBox="0 0 10 10">
                    <path d="M0 0L10 10M10 0L0 10" stroke="currentColor" strokeWidth="1" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="window-content" style={{ padding: "20px" }}>
              <div style={{ marginBottom: "15px" }}>
                <strong style={{ color: "#333" }}>Tip:</strong>
                <div style={{ marginTop: "5px" }}>
                  <span style={getTypeStyle(selectedLog.type)}>{selectedLog.type}</span>
                </div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <strong style={{ color: "#333" }}>Datum i vreme:</strong>
                <div style={{ marginTop: "5px", color: "#666" }}>
                  {formatDate(selectedLog.createdAt)}
                </div>
              </div>

              <div>
                <strong style={{ color: "#333" }}>Opis:</strong>
                <div 
                  style={{ 
                    marginTop: "5px", 
                    padding: "12px", 
                    background: "#f9f9f9", 
                    borderRadius: "4px",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    color: "#333"
                  }}
                >
                  {selectedLog.description}
                </div>
              </div>

              <div style={{ marginTop: "20px", textAlign: "right" }}>
                <button 
                  className="btn btn-accent"
                  onClick={() => setSelectedLog(null)}
                >
                  Zatvori
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};