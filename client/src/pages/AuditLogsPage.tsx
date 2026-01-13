import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IAuditAPI } from "../api/audit/IAuditAPI";
import { AuditLogDTO } from "../models/audit/AuditLogDTO";
import { useAuth } from "../hooks/useAuthHook";
import { AuditLogTable } from "../components/audit/AuditLogTable";
import { UpdateAuditLogDTO } from "../models/audit/UpdateAuditLogDTO";

interface AuditLogsPageProps {
  auditAPI: IAuditAPI;
}

export const AuditLogsPage: React.FC<AuditLogsPageProps> = ({ auditAPI }) => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [logs, setLogs] = useState<AuditLogDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchLogs = async () => {
    if (!token) {
      setError("Niste ulogovani");
      setIsLoading(false);
      return;
    }
    
    try {
      setIsLoading(true);
      setError(null);
      const data = await auditAPI.getAll(token);
      setLogs(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Greška prilikom učitavanja događaja";

          setError(message);
          console.error("Error fetching audit logs:", err);

    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!token) {
      setError("Niste ulogovani");
      return;
    }

    if (!window.confirm(`Da li ste sigurni da želite da obrišete događaj #${id}?`)) {
      return;
    }

    try {
      await auditAPI.delete(token, id);
      setLogs(prevLogs => prevLogs.filter(log => log.id !== id));
      setSuccess(`Događaj #${id} je uspešno obrisan`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Greška prilikom brisanja događaja";

      setError(message);
      console.error("Error deleting audit log:", err);
    }
  };

  const handleUpdate = async (id: number, data: UpdateAuditLogDTO) => {
    if (!token) {
      setError("Niste ulogovani");
      return;
    }

    try {
      const updatedLog = await auditAPI.update(token, id, data);
      
      setLogs(prevLogs => 
        prevLogs.map(log => log.id === id ? updatedLog : log)
      );
      
      setSuccess(`Događaj #${id} je uspešno ažuriran`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Greška prilikom ažuriranja događaja";

      setError(message);
      console.error("Error updating audit log:", err);
      throw err;
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [token]);

  const handleBack = () => {
    navigate("/dashboard");
  };

  return (
    <div style={{ minHeight: "100vh" }}>
     
      {error && (
        <div 
          className="card"
          style={{
            padding: "12px 20px",
            margin: "20px 30px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "rgba(244, 67, 54, 0.15)",
            borderLeft: "4px solid #ef5350"
          }}
        >
          <span style={{ color: "#ef5350", fontWeight: 600 }}>{error}</span>
          <button 
            onClick={fetchLogs}
            className="btn btn-standard"
            style={{ padding: "6px 12px", fontSize: "14px" }}
          >
            Pokušaj ponovo
          </button>
        </div>
      )}

      {/* Success notifikacija */}
      {success && (
        <div 
          className="card"
          style={{
            padding: "12px 20px",
            margin: "20px 30px",
            backgroundColor: "rgba(76, 175, 80, 0.15)",
            borderLeft: "4px solid #66bb6a"
          }}
        >
          <span style={{ color: "#66bb6a", fontWeight: 600 }}>{success}</span>
        </div>
      )}
      
      {/* Glavni sadržaj */}
      <AuditLogTable 
        logs={logs} 
        isLoading={isLoading} 
        onBack={handleBack}
        onDelete={handleDelete}
        onUpdate={handleUpdate} 
      />
      
     
      <button 
        onClick={fetchLogs}
        className="btn btn-accent"
        style={{
          position: "fixed",
          bottom: "30px",
          right: "30px",
          padding: "12px 24px",
          borderRadius: "24px",
          fontSize: "16px",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
          fontWeight: 600
        }}
        title="Osveži listu događaja"
      >
        🔄 Osveži
      </button>
    </div>
  );
};