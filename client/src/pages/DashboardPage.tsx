import React from "react";
import { useAuth } from "../hooks/useAuthHook";
import { useNavigate } from "react-router-dom";
import { DashboardNavbar } from "../components/dashboard/navbar/Navbar";

type DashboardCard = {
  id: string;
  title: string;
  description: string;
  path: string;
  icon: React.ReactNode;
  roles: string[];
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const roleSrpski: Record<string, string> = {
    ADMIN: "Administrator",
    SALES_MANAGER: "Menadžer prodaje",
    SELLER: "Prodavac",
  };

  const dashboardCards: DashboardCard[] = [
    {
      id: "production",
      title: "Proizvodnja",
      description: "Upravljanje biljkama, sadnja, prilagođavanje jačine i berba.",
      path: "/production",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2C12 2 8 6 8 10C8 12.21 9.79 14 12 14C14.21 14 16 12.21 16 10C16 6 12 2 12 2Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 14V22"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      roles: ["SELLER", "SALES_MANAGER"],
    },
    {
      id: "processing",
      title: "Prerada parfema",
      description: "Pokretanje prerade biljaka u parfeme i pregled batch-eva.",
      path: "/processing",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M9 2L7 6H3L6 18H18L21 6H17L15 2H9Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 11V15"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ),
      roles: ["SELLER", "SALES_MANAGER"],
    },
    {
      id: "storage",
      title: "Skladištenje",
      description: "Upravljanje skladištima, ambalažama i slanje paketa.",
      path: "/storage",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <rect
            x="3"
            y="7"
            width="18"
            height="13"
            stroke="currentColor"
            strokeWidth="2"
            rx="2"
          />
          <path
            d="M8 7V5C8 4 8.5 3 10 3H14C15.5 3 16 4 16 5V7"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      ),
      roles: ["SELLER", "SALES_MANAGER"],
    },
    {
      id: "sales",
      title: "Prodaja",
      description: "Pregled kataloga, dodavanje u korpu i izvršavanje prodaje.",
      path: "/sales",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <circle cx="9" cy="21" r="1" fill="currentColor" />
          <circle cx="20" cy="21" r="1" fill="currentColor" />
          <path
            d="M1 1H5L7.68 14.39C7.77 14.78 8.06 15.09 8.44 15.21L19.55 18.72C19.93 18.84 20.34 18.7 20.57 18.39L23 15"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 13H23"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      roles: ["SELLER", "SALES_MANAGER"],
    },
    {
      id: "analytics",
      title: "Analiza prodaje",
      description: "Pregled summary statistika, trend prodaje, top 10 parfema i izvoz izveštaja u PDF.",
      path: "/analytics",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M3 3V21H21"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 16L12 11L16 15L21 8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      roles: ["ADMIN"],
    },
    {
      id: "performance",
      title: "Analiza performansi",
      description: "Pokretanje simulacija logističkih algoritama, pregled efikasnosti i izvoz izveštaja o performansama u PDF.",
      path: "/performance",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2L2 7L12 12L22 7L12 2Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M2 17L12 22L22 17"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M2 12L12 17L22 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      roles: ["ADMIN"],
    },
    {
      id: "audit",
      title: "Admin panel",
      description: "Pregled sistemskih događaja i logova.",
      path: "/audit-logs",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 2V8H20"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      roles: ["ADMIN"],
    },
  ];

  const filteredCards = dashboardCards.filter((card) =>
    card.roles.includes(user?.role || "")
  );

  const handleNavigate = (path: string) => {
    navigate(path);
  };

  return (
    <>
      {/* NAVBAR KOMPONENTA */}
      <DashboardNavbar />

      {/* DASHBOARD CONTENT */}
      <div style={{ padding: 30 }}>
        {/* HEADER */}
        <div className="dashboard-header">
          <div className="dashboard-header-info">
            <h1>Dobrodošli, {user?.username}!</h1>
            <div className="dashboard-subtitle">
              {user?.role ? roleSrpski[user.role] ?? user.role : "Korisnik"}
            </div>
          </div>
        </div>

        {/* CARDS GRID */}
        <div className="dashboard-grid">
          {filteredCards.length === 0 ? (
            <div className="dashboard-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L2 7L12 12L22 7L12 2Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="dashboard-empty-text">
                Nema dostupnih modula za vašu ulogu
              </div>
            </div>
          ) : (
            filteredCards.map((card) => (
              <div key={card.id} className="dashboard-card">
                <div className="dashboard-card-icon">{card.icon}</div>

                <div className="dashboard-card-content">
                  <div className="dashboard-card-title">{card.title}</div>
                  <div className="dashboard-card-description">{card.description}</div>
                </div>

                <button
                  className="btn btn-accent dashboard-card-btn"
                  onClick={() => handleNavigate(card.path)}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M6 3L11 8L6 13"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Otvori modul
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};