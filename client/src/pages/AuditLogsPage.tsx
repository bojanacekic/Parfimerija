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
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška prilikom učitavanja događaja");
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
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška prilikom brisanja događaja");
      console.error("Error deleting audit log:", err);
    }
  };

  // ← Dodaj funkciju za ažuriranje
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
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška prilikom ažuriranja događaja");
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
    <div style={{ minHeight: "100vh", background: "#f5f5f5" }}>
      {error && (
        <div style={{
          background: "#ffebee",
          color: "#d32f2f",
          padding: "12px 20px",
          margin: "20px",
          borderRadius: "4px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          {error}
          <button 
            onClick={fetchLogs}
            style={{
              background: "#d32f2f",
              color: "white",
              border: "none",
              padding: "6px 12px",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Pokušaj ponovo
          </button>
        </div>
      )}

      {success && (
        <div style={{
          background: "#e8f5e9",
          color: "#2e7d32",
          padding: "12px 20px",
          margin: "20px",
          borderRadius: "4px"
        }}>
          {success}
        </div>
      )}
      
      <AuditLogTable 
        logs={logs} 
        isLoading={isLoading} 
        onBack={handleBack}
        onDelete={handleDelete}
        onUpdate={handleUpdate} 
      />
      
      <button 
        onClick={fetchLogs}
        style={{
          position: "fixed",
          bottom: "30px",
          right: "30px",
          background: "#1976d2",
          color: "white",
          border: "none",
          padding: "12px 24px",
          borderRadius: "24px",
          fontSize: "16px",
          cursor: "pointer",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)"
        }}
      >
        🔄 Osveži
      </button>
    </div>
  );
};