import React, { useState, useMemo } from "react";
import { AuditLogType } from "../../enums/AuditLogType";
import { AuditLogDTO } from "../../models/audit/AuditLogDTO";

interface AuditLogTableProps {
  logs: AuditLogDTO[];
  isLoading?: boolean;
}

export const AuditLogTable: React.FC<AuditLogTableProps> = ({ logs, isLoading }) => {
  const [filterType, setFilterType] = useState<AuditLogType | "ALL">("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "type">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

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
      borderRadius: "12px",
      fontSize: "12px",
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
    return <div style={{ textAlign: "center", padding: "40px" }}>Učitavanje događaja...</div>;
  }

  return (
    <div style={{ padding: "20px", maxWidth: "1400px", margin: "0 auto" }}>
      <div style={{ marginBottom: "20px", paddingBottom: "15px", borderBottom: "2px solid #e0e0e0" }}>
        <h2 style={{ margin: 0 }}>Evidencija događaja</h2>
        <div style={{ display: "flex", gap: "20px", marginTop: "10px" }}>
          <span>Ukupno: {logs.length}</span>
          <span style={{ color: "#1976d2" }}>INFO: {logs.filter(l => l.type === AuditLogType.INFO).length}</span>
          <span style={{ color: "#f57c00" }}>WARNING: {logs.filter(l => l.type === AuditLogType.WARNING).length}</span>
          <span style={{ color: "#d32f2f" }}>ERROR: {logs.filter(l => l.type === AuditLogType.ERROR).length}</span>
        </div>
      </div>

      <div style={{ display: "flex", gap: "20px", marginBottom: "20px", padding: "15px", background: "#f9f9f9", borderRadius: "8px" }}>
        <div>
          <label style={{ marginRight: "10px", fontWeight: 600 }}>Tip:</label>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value as AuditLogType | "ALL")}>
            <option value="ALL">Svi</option>
            <option value={AuditLogType.INFO}>INFO</option>
            <option value={AuditLogType.WARNING}>WARNING</option>
            <option value={AuditLogType.ERROR}>ERROR</option>
          </select>
        </div>

        <div style={{ flex: 1 }}>
          <label style={{ marginRight: "10px", fontWeight: 600 }}>Pretraga:</label>
          <input
            type="text"
            placeholder="Pretraži po opisu..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: "100%", padding: "8px 12px" }}
          />
        </div>
      </div>

      <div style={{ overflowX: "auto", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", background: "white" }}>
          <thead style={{ background: "#f5f5f5" }}>
            <tr>
              <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 600 }}>ID</th>
              <th 
                onClick={() => toggleSort("type")} 
                style={{ padding: "12px 16px", textAlign: "left", fontWeight: 600, cursor: "pointer" }}
              >
                Tip {sortBy === "type" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 600 }}>Opis</th>
              <th 
                onClick={() => toggleSort("date")} 
                style={{ padding: "12px 16px", textAlign: "left", fontWeight: 600, cursor: "pointer" }}
              >
                Datum i vreme {sortBy === "date" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedLogs.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: "center", padding: "40px", color: "#999", fontStyle: "italic" }}>
                  Nema pronađenih događaja
                </td>
              </tr>
            ) : (
              filteredAndSortedLogs.map((log) => (
                <tr key={log.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                  <td style={{ padding: "12px 16px" }}>{log.id}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={getTypeStyle(log.type)}>{log.type}</span>
                  </td>
                  <td style={{ padding: "12px 16px", maxWidth: "500px", wordWrap: "break-word" }}>
                    {log.description}
                  </td>
                  <td style={{ padding: "12px 16px", whiteSpace: "nowrap", color: "#666" }}>
                    {formatDate(log.createdAt)}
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