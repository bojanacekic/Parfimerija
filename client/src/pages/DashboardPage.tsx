import React from "react";
import { useAuth } from "../hooks/useAuthHook";
import { Link, useNavigate } from "react-router-dom";

export const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const canAccessProduction =
    user?.role === "SELLER" ||
    user?.role === "SALES_MANAGER";

  const roleSrpski: Record<string, string> = {
    ADMIN: "ADMINISTRATOR",
    SALES_MANAGER: "MENADŽER PRODAJE",
    SELLER: "PRODAVAC",
  
  }

  return (
    <div style={{ padding: "40px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Dobrodošli, {user?.username}!</h1>

        <button
          onClick={handleLogout}
          className="btn btn-ghost"
          style={{ padding: "8px 16px" }}
        >
          Logout
        </button>
      </div>

      <div style={{ marginTop: "30px" }}>
        <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
          <h3>Profil</h3>
          <p style={{ marginTop: "5px" }}>Korisničko ime: {user?.username}</p>
          <p style={{ marginTop: "5px" }}>Uloga: {user?.role ? roleSrpski[user.role] ?? user.role : "-"}</p>
        </div>

        {canAccessProduction && (
          <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
            <h3>Proizvodnja</h3>
            <p style={{ marginTop: "8px" }}>
              Upravljanje biljkama, sadnja, prilagođavanje jačine i berba.
            </p>

            <Link
              to="/production"
              className="btn btn-accent"
              style={{ marginTop: "15px", display: "inline-block" }}
            >
              Otvori proizvodnju
            </Link>
          </div>
        )}

        {canAccessProduction && (
          <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
            <h3>Prerada parfema</h3>
            <p style={{ marginTop: "8px" }}>
              Pokretanje prerade biljaka u parfeme i pregled batch-eva.
            </p>
        
            <Link
              to="/processing"
              className="btn btn-accent"
              style={{ marginTop: "15px", display: "inline-block" }}
            >
              Otvori preradu
            </Link>
          </div>
        )}
        {canAccessProduction && (
          <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
            <h3>Skladištenje</h3>
            <p style={{ marginTop: "8px" }}>
              Upravljanje skladištima, ambalažama i slanje paketa.
            </p>

            <Link
              to="/storage"
              className="btn btn-accent"
              style={{ marginTop: "15px", display: "inline-block" }}
            >
              Otvori skladištenje
            </Link>
          </div>
        )}

        {(user?.role === "SELLER" || user?.role === "SALES_MANAGER") && (
          <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
            <h3>Prodaja</h3>
            <p style={{ marginTop: "8px" }}>
              Pregled kataloga, dodavanje u korpu i izvršavanje prodaje.
            </p>

            <Link
              to="/sales"
              className="btn btn-accent"
              style={{ marginTop: "15px", display: "inline-block" }}
            >
              Otvori prodaju
            </Link>
          </div>
        )}

        {user?.role === "ADMIN" && (
          <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
            <h3>Analiza prodaje</h3>
            <p style={{ marginTop: "8px" }}>
              Pregled summary statistika, trend prodaje, top 10 parfema i izvoz izveštaja u PDF.
            </p>

            <Link
              to="/analytics"
              className="btn btn-accent"
              style={{ marginTop: "15px", display: "inline-block" }}
            >
              Otvori analitiku
            </Link>
          </div>
        )}

        {user?.role === "ADMIN" && (
          <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
            <h3>Analiza performansi</h3>
            <p style={{ marginTop: "8px" }}>
              Pokretanje simulacija logističkih algoritama, pregled efikasnosti i izvoz
              izveštaja o performansama u PDF.
            </p>

            <Link
              to="/performance"
              className="btn btn-accent"
              style={{ marginTop: "15px", display: "inline-block" }}
            >
              Otvori analizu performansi
            </Link>
          </div>
        )}

        {user?.role === "ADMIN" && (
          <div className="card" style={{ padding: "24px" }}>
            <h3>Admin panel</h3>
            <p style={{ marginTop: "10px" }}>
              Pregled sistemskih događaja i logova.
            </p>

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
