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
  onRefresh?: () => void;
}

export const AuditLogTable: React.FC<AuditLogTableProps> = ({
  logs,
  isLoading,
  onBack,
  onDelete,
  onUpdate,
  onRefresh,
}) => {
  const [filterType, setFilterType] = useState<AuditLogType | "ALL">("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "type">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedLog, setSelectedLog] = useState<AuditLogDTO | null>(null);
  const [editingLog, setEditingLog] = useState<AuditLogDTO | null>(null);
  const [editFormData, setEditFormData] = useState<UpdateAuditLogDTO>({
    type: AuditLogType.INFO,
    description: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredAndSortedLogs = useMemo(() => {
    let filtered = logs;

    if (filterType !== "ALL") {
      filtered = filtered.filter((log) => log.type === filterType);
    }

    if (searchTerm) {
      filtered = filtered.filter((log) =>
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

  const getTypeBadgeClass = (type: AuditLogType): string => {
    switch (type) {
      case AuditLogType.INFO:
        return "audit-badge-info";
      case AuditLogType.WARNING:
        return "audit-badge-warning";
      case AuditLogType.ERROR:
        return "audit-badge-error";
      default:
        return "";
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
      second: "2-digit",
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
      description: log.description || "",
    });
  };

  const handleSaveEdit = async () => {
    if (!editingLog || !onUpdate) return;

    setIsSubmitting(true);
    try {
      await onUpdate(editingLog.id, editFormData);
      setEditingLog(null);
    } catch (error) {
    } finally {
      setIsSubmitting(false);
    }
  };

  const infoCount = logs.filter((l) => l.type === AuditLogType.INFO).length;
  const warningCount = logs.filter((l) => l.type === AuditLogType.WARNING).length;
  const errorCount = logs.filter((l) => l.type === AuditLogType.ERROR).length;

  if (isLoading) {
    return (
      <div style={{ padding: 30 }}>
        <div className="loading-container">
          <div className="spinner"></div>
          <div style={{ marginTop: 12, color: "var(--win11-text-secondary)" }}>
            Učitavanje događaja...
          </div>
        </div>
      </div>
    );
  }

  const actionsCellStyle: React.CSSProperties = {
    minWidth: 120,
    width: 120,
    whiteSpace: "nowrap",
    overflow: "visible",
  };

  const actionsGroupStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    flexWrap: "nowrap",
    overflow: "visible",
  };

  const actionBtnStyle: React.CSSProperties = {
    width: 32,
    height: 32,
    minWidth: 32,
    minHeight: 32,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    color: "inherit", 
    overflow: "visible",
  };

  const svgStyle: React.CSSProperties = {
    display: "block",
    flexShrink: 0,
  };

  return (
    <div style={{ padding: 30 }}>
      <div className="analytics-header">
        <div className="analytics-header-info">
          <h1>Evidencija događaja</h1>
          <div className="audit-stats">
            <div className="audit-stat-item">
              <span className="audit-stat-label">Ukupno:</span>
              <span className="audit-stat-value">{logs.length}</span>
            </div>
            <div className="audit-stat-item info">
              <span className="audit-stat-label">INFO:</span>
              <span className="audit-stat-value">{infoCount}</span>
            </div>
            <div className="audit-stat-item warning">
              <span className="audit-stat-label">WARNING:</span>
              <span className="audit-stat-value">{warningCount}</span>
            </div>
            <div className="audit-stat-item error">
              <span className="audit-stat-label">ERROR:</span>
              <span className="audit-stat-value">{errorCount}</span>
            </div>
          </div>
        </div>

        <div className="analytics-header-actions">
          {onRefresh && (
            <button className="btn btn-accent" onClick={onRefresh}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M13 3V7H9M3 13V9H7M13.5 7C13 5.5 12 4 10.5 3C8 1.5 5 2 3 4M2.5 9C3 10.5 4 12 5.5 13C8 14.5 11 14 13 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Osveži
            </button>
          )}

          {onBack && (
            <button className="btn btn-standard" onClick={onBack}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M10 13L5 8L10 3"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Nazad
            </button>
          )}
        </div>
      </div>

      <div className="audit-filters-card">
        <div className="audit-filters-group">
          <div className="audit-filter-item">
            <label className="audit-filter-label">Tip događaja</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as AuditLogType | "ALL")}
            >
              <option value="ALL">Svi</option>
              <option value={AuditLogType.INFO}>INFO</option>
              <option value={AuditLogType.WARNING}>WARNING</option>
              <option value={AuditLogType.ERROR}>ERROR</option>
            </select>
          </div>

          <div className="audit-filter-item search">
            <label className="audit-filter-label">Pretraga</label>
            <input
              type="text"
              placeholder="Pretraži po opisu..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="audit-table-card" style={{ overflow: "visible" }}>
        <div className="audit-table-container" style={{ overflowX: "auto", overflowY: "visible" }}>
          <table className="audit-table" style={{ tableLayout: "auto" }}>
            <thead>
              <tr>
                <th className="audit-th-id">ID</th>
                <th className="audit-th-type audit-th-sortable" onClick={() => toggleSort("type")}>
                  Tip
                  {sortBy === "type" && (
                    <span className="audit-sort-icon">{sortOrder === "asc" ? "↑" : "↓"}</span>
                  )}
                </th>
                <th className="audit-th-description">Opis</th>
                <th className="audit-th-date audit-th-sortable" onClick={() => toggleSort("date")}>
                  Datum i vreme
                  {sortBy === "date" && (
                    <span className="audit-sort-icon">{sortOrder === "asc" ? "↑" : "↓"}</span>
                  )}
                </th>
                <th className="audit-th-actions" style={{ minWidth: 120, whiteSpace: "nowrap" }}>
                  Akcije
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredAndSortedLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="audit-empty">
                    Nema pronađenih događaja
                  </td>
                </tr>
              ) : (
                filteredAndSortedLogs.map((log) => (
                  <tr key={log.id} className="audit-row">
                    <td className="audit-td-id">{log.id}</td>
                    <td className="audit-td-type">
                      <span className={`audit-badge ${getTypeBadgeClass(log.type)}`}>{log.type}</span>
                    </td>
                    <td className="audit-td-description">
                      {log.description.length > 80
                        ? `${log.description.substring(0, 80)}...`
                        : log.description}
                    </td>
                    <td className="audit-td-date">{formatDate(log.createdAt)}</td>

                    <td className="audit-td-actions" style={actionsCellStyle}>
                      <div className="audit-actions-group" style={actionsGroupStyle}>
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="audit-action-btn view"
                          title="Prikaži detalje"
                          style={actionBtnStyle}
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={svgStyle}>
                            <path
                              d="M8 3C4 3 1 8 1 8s3 5 7 5 7-5 7-5-3-5-7-5z"
                              stroke="currentColor"
                              strokeWidth="2"
                            />
                            <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="2" />
                          </svg>
                        </button>

                        {onUpdate && (
                          <button
                            onClick={() => handleEditClick(log)}
                            className="audit-action-btn edit"
                            title="Izmeni događaj"
                            style={actionBtnStyle}
                          >
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={svgStyle}>
                              <path
                                d="M11 2L14 5L5 14H2V11L11 2Z"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>
                        )}

                        {onDelete && (
                          <button
                            onClick={() => onDelete(log.id)}
                            className="audit-action-btn delete"
                            title="Obriši događaj"
                            style={actionBtnStyle}
                          >
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={svgStyle}>
                              <path
                                d="M3 4H13M5 4V3C5 2 5.5 1 7 1H9C10.5 1 11 2 11 3V4M6 7V11M10 7V11M4 4L5 13H11L12 4"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                              />
                            </svg>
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

      {selectedLog && (
        <div className="overlay" onClick={() => setSelectedLog(null)}>
          <div className="window audit-modal" onClick={(e) => e.stopPropagation()}>
            <div className="audit-modal-header">
              <h3>Detalji događaja #{selectedLog.id}</h3>
              <button className="audit-modal-close" onClick={() => setSelectedLog(null)}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M12 4L4 12M4 4L12 12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="audit-modal-body">
              <div className="audit-modal-field">
                <label className="audit-modal-label">Tip:</label>
                <span className={`audit-badge ${getTypeBadgeClass(selectedLog.type)}`}>
                  {selectedLog.type}
                </span>
              </div>

              <div className="audit-modal-field">
                <label className="audit-modal-label">Datum i vreme:</label>
                <div className="audit-modal-value">{formatDate(selectedLog.createdAt)}</div>
              </div>

              <div className="audit-modal-field">
                <label className="audit-modal-label">Opis:</label>
                <div className="audit-modal-description">{selectedLog.description}</div>
              </div>

              <div className="audit-modal-footer">
                <button className="btn btn-accent" onClick={() => setSelectedLog(null)}>
                  Zatvori
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingLog && (
        <div className="overlay" onClick={() => !isSubmitting && setEditingLog(null)}>
          <div className="window audit-modal" onClick={(e) => e.stopPropagation()}>
            <div className="audit-modal-header">
              <h3>Izmeni događaj #{editingLog.id}</h3>
              <button
                className="audit-modal-close"
                onClick={() => !isSubmitting && setEditingLog(null)}
                disabled={isSubmitting}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M12 4L4 12M4 4L12 12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="audit-modal-body">
              <div className="audit-modal-field">
                <label className="audit-modal-label">Tip:</label>
                <select
                  value={editFormData.type || AuditLogType.INFO}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      type: e.target.value as AuditLogType,
                    })
                  }
                  disabled={isSubmitting}
                >
                  <option value={AuditLogType.INFO}>INFO</option>
                  <option value={AuditLogType.WARNING}>WARNING</option>
                  <option value={AuditLogType.ERROR}>ERROR</option>
                </select>
              </div>

              <div className="audit-modal-field">
                <label className="audit-modal-label">Opis:</label>
                <textarea
                  value={editFormData.description || ""}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      description: e.target.value,
                    })
                  }
                  disabled={isSubmitting}
                  placeholder="Unesite opis događaja..."
                  className="audit-modal-textarea"
                />
              </div>

              <div className="audit-modal-footer">
                <button
                  onClick={() => setEditingLog(null)}
                  disabled={isSubmitting}
                  className="btn btn-standard"
                >
                  Otkaži
                </button>
                <button
                  onClick={handleSaveEdit}
                  disabled={isSubmitting || !editFormData.type || !editFormData.description?.trim()}
                  className="btn btn-accent"
                >
                  {isSubmitting ? (
                    <>
                      <span className="spinner-small"></span>
                      Čuvanje...
                    </>
                  ) : (
                    "Sačuvaj"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
