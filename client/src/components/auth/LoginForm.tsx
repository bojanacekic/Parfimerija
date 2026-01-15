import React, { useState } from "react";
import { IAuthAPI } from "../../api/auth/IAuthAPI";
import { LoginUserDTO } from "../../models/auth/LoginUserDTO";
import { useAuth } from "../../hooks/useAuthHook";
import { useNavigate } from "react-router-dom";

type LoginFormProps = {
  authAPI: IAuthAPI;
};

type FieldErrors = {
  username?: string;
  password?: string;
  general?: string;
};

export const LoginForm: React.FC<LoginFormProps> = ({ authAPI }) => {
  const [formData, setFormData] = useState<LoginUserDTO>({
    username: "",
    password: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validateField = (name: keyof LoginUserDTO, value: string): string | undefined => {
    if (name === "username") {
      if (!value.trim()) {
        return "Korisničko ime je obavezno";
      }
      if (value.trim().length < 3) {
        return "Korisničko ime mora imati najmanje 3 karaktera";
      }
    }
    
    if (name === "password") {
      if (!value) {
        return "Šifra je obavezna";
      }
      if (value.length < 6) {
        return "Šifra mora imati najmanje 6 karaktera";
      }
    }
    
    return undefined;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const fieldName = name as keyof LoginUserDTO;
    
    setFormData({
      ...formData,
      [fieldName]: value,
    });
    
    // Clear error for this field when user types
    setErrors(prev => ({
      ...prev,
      [fieldName]: undefined,
      general: undefined
    }));
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const fieldName = name as keyof LoginUserDTO;
    const error = validateField(fieldName, value);
    
    if (error) {
      setErrors(prev => ({
        ...prev,
        [fieldName]: error
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FieldErrors = {};
    
    const usernameError = validateField("username", formData.username);
    if (usernameError) newErrors.username = usernameError;
    
    const passwordError = validateField("password", formData.password);
    if (passwordError) newErrors.password = passwordError;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);

    try {
      const response = await authAPI.login(formData);

      if (response.success && response.token) {
        login(response.token);
        navigate("/dashboard");
      } else {
        setErrors({ general: response.message || "Prijava neuspešna. Pokušajte ponovo." });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Došlo je do greške. Pokušajte ponovo.";
      setErrors({ general: message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label 
          htmlFor="username" 
          style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: 600 }}
        >
          Korisničko ime:
        </label>
        <input
          type="text"
          id="username"
          name="username"
          value={formData.username}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Unesite vaše korisničko ime"
          disabled={isLoading}
          style={{
            borderColor: errors.username ? "var(--win11-close-hover)" : undefined
          }}
        />
        {errors.username && (
          <div style={{ marginTop: "4px", fontSize: "12px", color: "var(--win11-close-hover)" }}>
            {errors.username}
          </div>
        )}
      </div>

      <div>
        <label 
          htmlFor="password" 
          style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: 600 }}
        >
          Šifra:
        </label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Unesite vašu šifru"
          disabled={isLoading}
          style={{
            borderColor: errors.password ? "var(--win11-close-hover)" : undefined
          }}
        />
        {errors.password && (
          <div style={{ marginTop: "4px", fontSize: "12px", color: "var(--win11-close-hover)" }}>
            {errors.password}
          </div>
        )}
      </div>

      {errors.general && (
        <div
          className="card"
          style={{
            padding: "12px 16px",
            backgroundColor: "rgba(196, 43, 28, 0.15)",
            borderColor: "var(--win11-close-hover)",
          }}
        >
          <div className="flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="var(--win11-close-hover)">
              <path d="M8 2a6 6 0 100 12A6 6 0 008 2zm0 1a5 5 0 110 10A5 5 0 018 3zm0 2a.5.5 0 01.5.5v3a.5.5 0 01-1 0v-3A.5.5 0 018 5zm0 6a.75.75 0 110 1.5.75.75 0 010-1.5z"/>
            </svg>
            <span style={{ fontSize: "13px", color: "var(--win11-text-primary)" }}>{errors.general}</span>
          </div>
        </div>
      )}

      <button
        type="submit"
        className="btn btn-accent"
        disabled={isLoading}
        style={{ marginTop: "8px" }}
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <div className="spinner" style={{ width: "16px", height: "16px", borderWidth: "2px" }}></div>
            <span>Prijavljivanje...</span>
          </div>
        ) : (
          "Prijava"
        )}
      </button>
      
      <div
        style={{
          marginTop: "16px",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        <button
          type="button"
          className="btn btn-ghost oauth-btn oauth-google"
          onClick={() =>
            window.location.href =
              `${import.meta.env.VITE_GATEWAY_URL}/auth/oauth/google`
          }
        >
          Nastavite sa Google-om
        </button>

        <button
          type="button"
          className="btn btn-ghost oauth-btn oauth-github"
          onClick={() =>
            window.location.href =
              `${import.meta.env.VITE_GATEWAY_URL}/auth/oauth/github`
          }
        >
          Nastavite sa Github-om
        </button>
      </div>
    </form>
  );
};