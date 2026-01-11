import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export function OAuthCallbackPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  useEffect(() => {
    const token = params.get("token");

    if (token) {
      localStorage.setItem("token", token);
      navigate("/dashboard", { replace: true }); // ili /dashboard kasnije
    } else {
      navigate("/", { replace: true });
    }
  }, [navigate, params]);

  return <div>Signing you in...</div>;
}