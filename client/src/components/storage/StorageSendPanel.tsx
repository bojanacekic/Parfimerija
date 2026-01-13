import React, { useState, useEffect } from "react";
import { StorageInfoDTO } from "../../models/storage/StorageInfoDTO";

interface StorageSendPanelProps {
  storageInfo: StorageInfoDTO | null;
  isLoading?: boolean;
  onSend: (brojAmbalaza: number) => Promise<void>;
  availablePackagesCount: number;
}

export const StorageSendPanel: React.FC<StorageSendPanelProps> = ({
  storageInfo,
  isLoading,
  onSend,
  availablePackagesCount,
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
      setSendError("Broj ambalaža mora biti veći od 0");
      return;
    }

    if (brojAmbalaza > availablePackagesCount) {
      setSendError(
        `Nema dovoljno spakovanih ambalaža! Dostupno: ${availablePackagesCount}, Traženo: ${brojAmbalaza}`
      );
      return;
    }

    setIsSending(true);
    setSendError(null);

    try {
      await onSend(brojAmbalaza);
      setBrojAmbalaza(storageInfo?.packagesPerShipment || 1);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Greška pri slanju ambalaža";

      setSendError(message);
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="card" style={{ padding: "20px", textAlign: "center" }}>
        <div className="spinner"></div>
        <p style={{ marginTop: 10 }}>Učitavanje informacija o skladištu...</p>
      </div>
    );
  }

  if (!storageInfo) {
    return (
      <div
        className="card"
        style={{
          padding: "20px",
          backgroundColor: "rgba(244, 67, 54, 0.15)",
          borderLeft: "4px solid #ef5350",
        }}
      >
        <span style={{ color: "#ef5350", fontWeight: 600 }}>
          Nije moguće učitati informacije o skladištu
        </span>
      </div>
    );
  }

  const hasEnoughPackages = brojAmbalaza <= availablePackagesCount;
  const isDisabled = isSending || brojAmbalaza <= 0 || !hasEnoughPackages;

  return (
    <div className="card" style={{ padding: "25px" }}>
      {/* Header */}
      <div
        style={{
          marginBottom: "20px",
          paddingBottom: "15px",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <h3 style={{ margin: 0, fontSize: "20px" }}>🚚 Slanje ambalaža</h3>
        <p style={{ margin: "8px 0 0 0", opacity: 0.8, fontSize: "14px" }}>
          Tip servisa: <strong>{storageInfo.serviceType}</strong>
        </p>
      </div>

      {/* Prikaz dostupnih ambalaža */}
      <div
        style={{
          padding: "12px",
          marginBottom: "15px",
          fontSize: "14px",
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          gap: "8px",
          backgroundColor:
            availablePackagesCount > 0
              ? "rgba(76, 175, 80, 0.15)"
              : "rgba(244, 67, 54, 0.15)",
          borderLeft:
            availablePackagesCount > 0
              ? "4px solid #66bb6a"
              : "4px solid #ef5350",
          borderRadius: "4px",
        }}
      >
        <span style={{ fontSize: "18px" }}>
          {availablePackagesCount > 0 ? "📦" : "⚠️"}
        </span>
        <span
          style={{
            color: availablePackagesCount > 0 ? "#66bb6a" : "#ef5350",
          }}
        >
          Dostupne ambalaže (SPAKOVAN): <strong>{availablePackagesCount}</strong>
        </span>
      </div>

      {/* Storage Info */}
      <div
        style={{
          padding: "15px",
          marginBottom: "20px",
          backgroundColor: "rgba(255, 255, 255, 0.03)",
          borderRadius: "4px",
          border: "1px solid rgba(255, 255, 255, 0.1)",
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
            <div style={{ opacity: 0.7, fontSize: "13px", marginBottom: "4px" }}>
              Uloga korisnika:
            </div>
            <div style={{ fontWeight: 600, fontSize: "16px" }}>
              {storageInfo.role}
            </div>
          </div>

          <div>
            <div style={{ opacity: 0.7, fontSize: "13px", marginBottom: "4px" }}>
              Ambalaže po slanju:
            </div>
            <div style={{ fontWeight: 600, fontSize: "16px" }}>
              {storageInfo.packagesPerShipment}
            </div>
          </div>

          <div>
            <div style={{ opacity: 0.7, fontSize: "13px", marginBottom: "4px" }}>
              Vreme nabavke po ambalaži:
            </div>
            <div style={{ fontWeight: 600, fontSize: "16px" }}>
              {storageInfo.timePerPackage}s
            </div>
          </div>

          <div>
            <div style={{ opacity: 0.7, fontSize: "13px", marginBottom: "4px" }}>
              Ukupno vreme (za {brojAmbalaza} ambalaža):
            </div>
            <div
              style={{
                color: "#ffa726",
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
            fontSize: "14px",
          }}
        >
          Broj ambalaža za slanje:
        </label>
        <input
          type="number"
          min="1"
          max={availablePackagesCount}
          value={brojAmbalaza}
          onChange={(e) => {
            const value = Number(e.target.value);
            setBrojAmbalaza(value);
            if (value > 0 && value <= availablePackagesCount) {
              setSendError(null);
            }
          }}
          disabled={isSending || availablePackagesCount === 0}
          style={{
            width: "100%",
            padding: "12px",
            fontSize: "16px",
            fontWeight: 600,
            opacity: availablePackagesCount === 0 ? 0.5 : 1,
          }}
        />
        {brojAmbalaza > availablePackagesCount && (
          <div
            style={{
              marginTop: "8px",
              fontSize: "12px",
              color: "#ef5350",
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
            padding: "12px",
            marginBottom: "15px",
            fontSize: "14px",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: "8px",
            backgroundColor: "rgba(244, 67, 54, 0.15)",
            borderLeft: "4px solid #ef5350",
            borderRadius: "4px",
          }}
        >
          <span style={{ fontSize: "18px" }}>❌</span>
          <span style={{ color: "#ef5350" }}>{sendError}</span>
        </div>
      )}

      {/* Warning ako nema ambalaža */}
      {availablePackagesCount === 0 && (
        <div
          style={{
            padding: "12px",
            marginBottom: "15px",
            fontSize: "14px",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: "8px",
            backgroundColor: "rgba(255, 152, 0, 0.15)",
            borderLeft: "4px solid #ffa726",
            borderRadius: "4px",
          }}
        >
          <span style={{ fontSize: "18px" }}>⚠️</span>
          <span style={{ color: "#ffa726" }}>
            Nema dostupnih spakovanih ambalaža! Prvo kreirajte ambalaže sa
            statusom SPAKOVAN.
          </span>
        </div>
      )}

      {/* Send Button */}
      <button
        onClick={handleSend}
        disabled={isDisabled}
        className="btn btn-accent"
        style={{
          width: "100%",
          padding: "14px",
          fontSize: "16px",
          fontWeight: 700,
          opacity: isDisabled ? 0.5 : 1,
        }}
      >
        {isSending
          ? "Slanje u toku..."
          : availablePackagesCount === 0
          ? "🚫 Nema dostupnih ambalaža"
          : `🚚 Pošalji ${brojAmbalaza} ambalaž${
              brojAmbalaza === 1 ? "u" : "e/a"
            }`}
      </button>

      {/* Info Text */}
      <div
        style={{
          marginTop: "15px",
          padding: "12px",
          fontSize: "13px",
          backgroundColor: "rgba(33, 150, 243, 0.15)",
          borderLeft: "4px solid #42a5f5",
          borderRadius: "4px",
        }}
      >
        <span style={{ color: "#42a5f5" }}>
          💡 <strong>Napomena:</strong> Sistem automatski koristi{" "}
          <strong>{storageInfo.serviceType}</strong> servis na osnovu vaše uloge (
          {storageInfo.role}).
        </span>
      </div>
    </div>
  );
};