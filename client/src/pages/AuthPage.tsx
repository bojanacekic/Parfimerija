import React, { useState, useEffect } from "react";
import { IAuthAPI } from "../api/auth/IAuthAPI";
import { LoginForm } from "../components/auth/LoginForm";
import { RegisterForm } from "../components/auth/RegisterForm";

type AuthPageProps = {
  authAPI: IAuthAPI;
};

export const AuthPage: React.FC<AuthPageProps> = ({ authAPI }) => {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

  useEffect(() => {
    const handler = (token: string) => {
      localStorage.setItem("token", token);
      setActiveTab("login");
    };

    window.electronAPI?.onOAuthToken(handler);

    return () => {
      window.electronAPI?.offOAuthToken(handler);
    };
  }, []);

  return (
    <div className="overlay-blur-none" style={{ position: "fixed" }}>
      <div className="window" style={{ width: "520px", maxWidth: "90%" }}>
        <div className="titlebar">
          <div className="titlebar-icon">
            <img style={{ marginTop: -5 }} src="/icon.png" width="20" height="20" />
          </div>
          <span className="titlebar-title">Authentication</span>
        </div>

        <div className="window-content" style={{ padding: 0 }}>
          <div className="auth-tabs">
            <button
              className={`auth-tab-btn ${activeTab === "login" ? "active" : ""}`}
              onClick={() => setActiveTab("login")}
            >
              Prijava
            </button>
            <button
              className={`auth-tab-btn ${activeTab === "register" ? "active" : ""}`}
              onClick={() => setActiveTab("register")}
            >
              Registracija
            </button>
          </div>

          <div style={{ padding: "24px" }}>
            {activeTab === "login" ? (
              <LoginForm authAPI={authAPI} />
            ) : (
              <RegisterForm authAPI={authAPI} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};