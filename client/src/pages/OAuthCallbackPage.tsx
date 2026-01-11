import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuthHook";

export function OAuthCallbackPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { login } = useAuth();
  const hasProcessed = useRef(false); // ✅ Prevent multiple executions

  useEffect(() => {
    // ✅ Guard: Run only once
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    console.log("=== OAuth Callback Page Loaded ===");
    console.log("Current URL:", window.location.href);
    console.log("URL params:", Object.fromEntries(params.entries()));
    
    const token = params.get("token");
    console.log("Token from URL:", token ? "✅ FOUND" : "❌ MISSING");

    if (token) {
      console.log("Token length:", token.length);
      console.log("Token preview:", token.substring(0, 20) + "...");
      
      // ✅ 1. Sačuvaj token u localStorage
      localStorage.setItem("token", token);
      console.log("✅ Token saved to localStorage");
      
      // ✅ 2. Pozovi login iz useAuth da se ažurira globalno stanje
      login(token);
      console.log("✅ login() called - useAuth state should be updated");
      
      // ✅ 3. Redirect na dashboard
      console.log("Redirecting to /dashboard...");
      navigate("/dashboard", { replace: true });
      
    } else {
      console.error("❌ No token found in URL");
      console.log("Redirecting to login page...");
      navigate("/", { replace: true });
    }
  }, []); // ✅ Empty dependency array - run once on mount

  return (
    <div className="overlay">
      <div className="window" style={{ width: "400px" }}>
        <div className="titlebar">
          <div className="titlebar-icon">
            <img style={{ marginTop: -5 }} src='/icon.png' width="20" height="20" />
          </div>
          <span className="titlebar-title">Authentication</span>
        </div>
        
        <div className="window-content">
          <div className="flex flex-col items-center gap-4" style={{ padding: "40px 24px" }}>
            <div className="spinner"></div>
            <h3 style={{ margin: 0 }}>Signing you in...</h3>
            <p style={{ fontSize: "13px", color: "var(--win11-text-tertiary)", margin: 0 }}>
              Please wait while we complete your authentication
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}