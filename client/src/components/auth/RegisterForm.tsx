import React, { useState } from "react";
import { IAuthAPI } from "../../api/auth/IAuthAPI";
import { RegistrationUserDTO } from "../../models/auth/RegistrationUserDTO";
import { UserRole } from "../../enums/UserRole";
import { useAuth } from "../../hooks/useAuthHook";
import { useNavigate } from "react-router-dom";

type RegisterFormProps = {
  authAPI: IAuthAPI;
};

type FieldErrors = {
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  general?: string;
};

export const RegisterForm: React.FC<RegisterFormProps> = ({ authAPI }) => {
  const [formData, setFormData] = useState<RegistrationUserDTO>({
    username: "",
    email: "",
    password: "",
    role: UserRole.SELLER,
    firstName: "",
    lastName: "",
    profileImage: "",
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [success, setSuccess] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validateField = (name: keyof RegistrationUserDTO | "confirmPassword", value: string): string | undefined => {
    if (name === "username") {
      if (!value.trim()) {
        return "Korisničko ime je obavezno";
      }
      if (value.trim().length < 3) {
        return "Korisničko ime mora imati najmanje 3 karaktera";
      }
    }
    
    if (name === "email") {
      if (!value || !value.includes("@")) {
        return "Neispravna email adresa";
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
    
    if (name === "confirmPassword") {
      if (value !== formData.password) {
        return "Šifre se ne poklapaju";
      }
    }
    
    if (name === "firstName") {
      if (value && value.length < 2) {
        return "Ime mora imati najmanje 2 karaktera";
      }
      if (!value.trim()) {
        return "Ime je obavezno";
      }
    }
    
    if (name === "lastName") {
      if (value && value.length < 2) {
        return "Prezime mora imati najmanje 2 karaktera";
      }
      if (!value.trim()) {
        return "Prezime je obavezno";
      }
    }
    
    if (name === "role") {
      if (!Object.values(UserRole).includes(value as UserRole)) {
        return "Neispravna uloga";
      }
    }
    
    return undefined;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const fieldName = name as keyof RegistrationUserDTO;
    
    setFormData({
      ...formData,
      [fieldName]: value,
    });
    
    setErrors(prev => ({
      ...prev,
      [fieldName]: undefined,
      general: undefined
    }));
    setSuccess("");
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConfirmPassword(e.target.value);
    setErrors(prev => ({
      ...prev,
      confirmPassword: undefined,
      general: undefined
    }));
    setSuccess("");
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const fieldName = name as keyof RegistrationUserDTO | "confirmPassword";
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
    
    const emailError = validateField("email", formData.email);
    if (emailError) newErrors.email = emailError;
    
    const passwordError = validateField("password", formData.password);
    if (passwordError) newErrors.password = passwordError;
    
    const confirmPasswordError = validateField("confirmPassword", confirmPassword);
    if (confirmPasswordError) newErrors.confirmPassword = confirmPasswordError;
    
    const firstNameError = validateField("firstName", formData.firstName || "");
    if (firstNameError) newErrors.firstName = firstNameError;
    
    const lastNameError = validateField("lastName", formData.lastName || "");
    if (lastNameError) newErrors.lastName = lastNameError;
    
    const roleError = validateField("role", formData.role);
    if (roleError) newErrors.role = roleError;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSuccess("");

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await authAPI.register(formData);

      if (response.success) {
        setSuccess(response.message || "Registracija uspešna!");
        
        if (response.token) {
          login(response.token);
          setTimeout(() => {
            navigate("/dashboard");
          }, 1500);
        }
      } else {
        setErrors({ general: response.message || "Registracija neuspešna. Pokušajte ponovo." });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Došlo je do greške. Pokušajte ponovo.";
      setErrors({ general: message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();

    reader.onloadend = () => {
      setFormData((prev) => ({
        ...prev,
        profileImage: reader.result as string,
      }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="auth-scroll">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="firstName"
            style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: 600 }}
          >
            Ime
          </label>
          <input
            type="text"
            id="firstName"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Unesite ime"
            disabled={isLoading}
            style={{
              borderColor: errors.firstName ? "var(--win11-close-hover)" : undefined
            }}
          />
          {errors.firstName && (
            <div style={{ marginTop: "4px", fontSize: "12px", color: "var(--win11-close-hover)" }}>
              {errors.firstName}
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="lastName"
            style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: 600 }}
          >
            Prezime
          </label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Unesite prezime"
            disabled={isLoading}
            style={{
              borderColor: errors.lastName ? "var(--win11-close-hover)" : undefined
            }}
          />
          {errors.lastName && (
            <div style={{ marginTop: "4px", fontSize: "12px", color: "var(--win11-close-hover)" }}>
              {errors.lastName}
            </div>
          )}
        </div>

        <div>
          <label 
            htmlFor="username" 
            style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: 600 }}
          >
            Korisničko ime
          </label>
          <input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Izaberite korisničko ime"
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
            htmlFor="email" 
            style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: 600 }}
          >
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="your.email@example.com"
            disabled={isLoading}
            style={{
              borderColor: errors.email ? "var(--win11-close-hover)" : undefined
            }}
          />
          {errors.email && (
            <div style={{ marginTop: "4px", fontSize: "12px", color: "var(--win11-close-hover)" }}>
              {errors.email}
            </div>
          )}
        </div>

        <div>
          <label 
            htmlFor="role" 
            style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: 600 }}
          >
            Uloga
          </label>
          <select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={isLoading}
            style={{
              borderColor: errors.role ? "var(--win11-close-hover)" : undefined
            }}
          >
            <option value={UserRole.SELLER}>Prodavač</option>
            <option value={UserRole.SALES_MANAGER}>Menadžer prodaje</option>
            <option value={UserRole.ADMIN}>Admin</option>
          </select>
          {errors.role && (
            <div style={{ marginTop: "4px", fontSize: "12px", color: "var(--win11-close-hover)" }}>
              {errors.role}
            </div>
          )}
        </div>

        <div>
          <label 
            htmlFor="password" 
            style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: 600 }}
          >
            Šifra
          </label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Napravite šifru (min 6 karaktera)"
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

        <div>
          <label 
            htmlFor="confirmPassword" 
            style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: 600 }}
          >
            Potvrda šifre
          </label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={confirmPassword}
            onChange={handleConfirmPasswordChange}
            onBlur={handleBlur}
            placeholder="Ponovo unesite vašu šifru"
            disabled={isLoading}
            style={{
              borderColor: errors.confirmPassword ? "var(--win11-close-hover)" : undefined
            }}
          />
          {errors.confirmPassword && (
            <div style={{ marginTop: "4px", fontSize: "12px", color: "var(--win11-close-hover)" }}>
              {errors.confirmPassword}
            </div>
          )}
        </div>

        <div>
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            Profilna slika 
            <span style={{ color: "var(--win11-text-tertiary)", fontWeight: 400 }}> (Opcionalno)</span>
          </label>

          <input
            type="file"
            accept="image/*"
            disabled={isLoading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                handleImageUpload(file);
              }
            }}
          />

          {formData.profileImage && (
            <img
              src={formData.profileImage}
              alt="Preview"
              style={{
                marginTop: "10px",
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                objectFit: "cover",
                border: "1px solid var(--win11-divider)",
              }}
            />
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

        {success && (
          <div
            className="card"
            style={{
              padding: "12px 16px",
              backgroundColor: "rgba(16, 124, 16, 0.15)",
              borderColor: "#107c10",
            }}
          >
            <div className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="#107c10">
                <path d="M8 2a6 6 0 110 12A6 6 0 018 2zm2.354 4.146a.5.5 0 010 .708l-3 3a.5.5 0 01-.708 0l-1.5-1.5a.5.5 0 11.708-.708L7 8.793l2.646-2.647a.5.5 0 01.708 0z"/>
              </svg>
              <span style={{ fontSize: "13px", color: "var(--win11-text-primary)" }}>{success}</span>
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
              <span>Kreiranje naloga...</span>
            </div>
          ) : (
            "Registracija"
          )}
        </button>
      </form>
    </div>
  );
};