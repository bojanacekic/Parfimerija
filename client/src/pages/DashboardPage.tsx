import React from "react";
import { useAuth } from "../hooks/useAuthHook";
import { Link } from "react-router-dom";

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div style={{ padding: "40px" }}>
      <h1>Dobrodošli, {user?.username}!</h1>
      
      <div style={{ marginTop: "30px" }}>
        <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
          <h3>Profil</h3>
          <p style={{ marginTop: "5px" }}>Username: {user?.username}</p>
          <p style={{ marginTop: "5px" }}>Uloga: {user?.role?.toUpperCase()}</p>
        </div>

        {user?.role?.toUpperCase() === "ADMIN" && (
          <div className="card" style={{ padding: "24px" }}>
            <h3>Admin Panel</h3>
            <p style={{ marginTop: "10px" }}>Pristup administratorskim funkcijama</p>
            <Link 
              to="/audit-logs" 
              className="btn btn-accent"
              style={{ marginTop: "15px", display: "inline-block" }}
            >
              Pregled akcija (Audit Logs)
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};