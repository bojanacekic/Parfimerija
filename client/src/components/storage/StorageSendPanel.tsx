import React, { useState, useEffect } from "react";
import { StorageInfoDTO } from "../../models/storage/StorageInfoDTO";

interface StorageSendPanelProps {
  storageInfo: StorageInfoDTO | null;
  isLoading?: boolean;
  onSend: (brojAmbalaza: number) => Promise<void>;
  availablePackagesCount: number; // ← DODATO!
}

export const StorageSendPanel: React.FC<StorageSendPanelProps> = ({
  storageInfo,
  isLoading,
  onSend,
  availablePackagesCount, // ← DODATO!
}) => {
  const [brojAmbalaza, setBrojAmbalaza] = useState<number>(1);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    if (storageInfo) {
      setBrojAmbalaza(storageInfo.packagesPerShipment);
    }
  }, [storageInfo]);

  const handleSend = async () => {
    if (brojAmbalaza <= 0) {
      setSendError("Broj ambalažа mora biti veći od 0");
      return;
    }

    // ← VALIDACIJA!
    if (brojAmbalaza > availablePackagesCount) {
      setSendError(
        `Nema dovoljno spakovanih ambalažа! Dostupno: ${availablePackagesCount}, Traženo: ${brojAmbalaza}`
      );
      return;
    }

    setIsSending(true);
    setSendError(null);

    try {
      await onSend(brojAmbalaza);
      // Resetuj input nakon uspešnog slanja
      setBrojAmbalaza(storageInfo?.packagesPerShipment || 1);
    } catch (error: any) {
      setSendError(error.response?.data?.message || "Greška pri slanju ambalažа");
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return (
      <div
        style={{
          padding: "20px",
          background: "white",
          borderRadius: "8px",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
          textAlign: "center",
        }}
      >
        Učitavanje informacija o skladištu...
      </div>
    );
  }

  if (!storageInfo) {
    return (
      <div
        style={{
          padding: "20px",
          background: "#ffebee",
          borderRadius: "8px",
          color: "#d32f2f",
        }}
      >
        Nije moguće učitati informacije o skladištu
      </div>
    );
  }

  // ← PROVERA DA LI IMA DOVOLJNO AMBALAŽА
  const hasEnoughPackages = brojAmbalaza <= availablePackagesCount;
  const isDisabled = isSending || brojAmbalaza <= 0 || !hasEnoughPackages;

  return (
    <div
      style={{
        padding: "25px",
        background: "white",
        borderRadius: "8px",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
        border: "2px solid #1976d2",
      }}
    >
      {/* Header */}
      <div
        style={{
          marginBottom: "20px",
          paddingBottom: "15px",
          borderBottom: "2px solid #e0e0e0",
        }}
      >
        <h3 style={{ margin: 0, color: "#1976d2", fontSize: "20px" }}>
          🚚 Slanje ambalažа
        </h3>
        <p style={{ margin: "8px 0 0 0", color: "#555", fontSize: "14px" }}>
          Tip servisa: <strong>{storageInfo.serviceType}</strong>
        </p>
      </div>

      {/* ← DODATO: Prikaz dostupnih ambalažа */}
      <div
        style={{
          background: availablePackagesCount > 0 ? "#e8f5e9" : "#ffebee",
          padding: "12px",
          borderRadius: "4px",
          marginBottom: "15px",
          fontSize: "14px",
          color: availablePackagesCount > 0 ? "#2e7d32" : "#d32f2f",
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <span style={{ fontSize: "18px" }}>
          {availablePackagesCount > 0 ? "📦" : "⚠️"}
        </span>
        <span>
          Dostupne ambalaže (SPAKOVAN): <strong>{availablePackagesCount}</strong>
        </span>
      </div>

      {/* Storage Info */}
      <div
        style={{
          background: "#f5f5f5",
          padding: "15px",
          borderRadius: "6px",
          marginBottom: "20px",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "15px",
          }}
        >
          <div>
            <div style={{ color: "#666", fontSize: "13px", marginBottom: "4px" }}>
              Uloga korisnika:
            </div>
            <div style={{ color: "#222", fontWeight: 600, fontSize: "16px" }}>
              {storageInfo.role}
            </div>
          </div>

          <div>
            <div style={{ color: "#666", fontSize: "13px", marginBottom: "4px" }}>
              Ambalaže po slanju:
            </div>
            <div style={{ color: "#222", fontWeight: 600, fontSize: "16px" }}>
              {storageInfo.packagesPerShipment}
            </div>
          </div>

          <div>
            <div style={{ color: "#666", fontSize: "13px", marginBottom: "4px" }}>
              Vreme nabavke po ambalažи:
            </div>
            <div style={{ color: "#222", fontWeight: 600, fontSize: "16px" }}>
              {storageInfo.timePerPackage}s
            </div>
          </div>

          <div>
            <div style={{ color: "#666", fontSize: "13px", marginBottom: "4px" }}>
              Ukupno vreme (za {brojAmbalaza} ambalaža):
            </div>
            <div
              style={{
                color: "#f57c00",
                fontWeight: 700,
                fontSize: "16px",
              }}
            >
              {(brojAmbalaza * storageInfo.timePerPackage).toFixed(1)}s
            </div>
          </div>
        </div>
      </div>

      {/* Input Form */}
      <div style={{ marginBottom: "20px" }}>
        <label
          style={{
            display: "block",
            marginBottom: "8px",
            fontWeight: 600,
            color: "#222",
            fontSize: "14px",
          }}
        >
          Broj ambalažа za slanje:
        </label>
        <input
          type="number"
          min="1"
          max={availablePackagesCount} // ← DODATO: maksimum je broj dostupnih
          value={brojAmbalaza}
          onChange={(e) => {
            const value = Number(e.target.value);
            setBrojAmbalaza(value);
            // Obriši error ako korisnik ispravi vrednost
            if (value > 0 && value <= availablePackagesCount) {
              setSendError(null);
            }
          }}
          disabled={isSending || availablePackagesCount === 0}
          style={{
            width: "100%",
            padding: "12px",
            fontSize: "16px",
            color: "#222",
            background: availablePackagesCount === 0 ? "#f5f5f5" : "white",
            border: `2px solid ${
              brojAmbalaza > availablePackagesCount ? "#d32f2f" : "#ccc"
            }`, // ← Crvena granica ako je previše
            borderRadius: "4px",
            fontWeight: 600,
          }}
        />
        {/* ← DODATO: Prikaz da li je validno */}
        {brojAmbalaza > availablePackagesCount && (
          <div
            style={{
              marginTop: "8px",
              fontSize: "12px",
              color: "#d32f2f",
              fontWeight: 600,
            }}
          >
            ⚠️ Tražite {brojAmbalaza - availablePackagesCount} više nego što je
            dostupno!
          </div>
        )}
      </div>

      {/* Error Message */}
      {sendError && (
        <div
          style={{
            background: "#ffebee",
            color: "#d32f2f",
            padding: "12px",
            borderRadius: "4px",
            marginBottom: "15px",
            fontSize: "14px",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span style={{ fontSize: "18px" }}>❌</span>
          <span>{sendError}</span>
        </div>
      )}

      {/* ← DODATO: Warning ako nema ambalažа */}
      {availablePackagesCount === 0 && (
        <div
          style={{
            background: "#fff3e0",
            color: "#f57c00",
            padding: "12px",
            borderRadius: "4px",
            marginBottom: "15px",
            fontSize: "14px",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span style={{ fontSize: "18px" }}>⚠️</span>
          <span>
            Nema dostupnih spakovanih ambalažа! Prvo kreirajte ambalaže sa
            statusom SPAKOVAN.
          </span>
        </div>
      )}

      {/* Send Button */}
      <button
        onClick={handleSend}
        disabled={isDisabled}
        style={{
          width: "100%",
          padding: "14px",
          fontSize: "16px",
          background: isDisabled ? "#ccc" : "#4caf50",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: isDisabled ? "not-allowed" : "pointer",
          fontWeight: 700,
          boxShadow: isDisabled ? "none" : "0 2px 4px rgba(0, 0, 0, 0.2)",
          transition: "all 0.2s ease",
        }}
      >
        {isSending
          ? "Slanje u toku..."
          : availablePackagesCount === 0
          ? "🚫 Nema dostupnih ambalažа"
          : `🚚 Pošalji ${brojAmbalaza} ambalaž${
              brojAmbalaza === 1 ? "u" : "e/a"
            }`}
      </button>

      {/* Info Text */}
      <div
        style={{
          marginTop: "15px",
          padding: "12px",
          background: "#e3f2fd",
          borderRadius: "4px",
          fontSize: "13px",
          color: "#1565c0",
        }}
      >
        💡 <strong>Napomena:</strong> Sistem automatski koristi{" "}
        <strong>{storageInfo.serviceType}</strong> servis na osnovu vaše uloge (
        {storageInfo.role}).
      </div>
    </div>
  );
};