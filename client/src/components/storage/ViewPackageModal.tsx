import React from "react";
import { PackageDTO } from "../../models/storage/PackageDTO";
import { ProcessedBatchDTO } from "../../models/processing/ProcessedBatchDTO";
import { PackageStatus } from "../../enums/PackageStatus";

interface ViewPackageModalProps {
  selectedPackage: PackageDTO | null;
  onClose: () => void;
  processingBatches: ProcessedBatchDTO[];
}

export const ViewPackageModal: React.FC<ViewPackageModalProps> = ({
  selectedPackage,
  onClose,
  processingBatches,
}) => {
  if (!selectedPackage) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0, 0, 0, 0.8)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: "600px",
          maxWidth: "90%",
          padding: 0,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3 style={{ margin: 0 }}>Detalji ambalaže #{selectedPackage.id}</h3>
          <button
            onClick={onClose}
            className="btn btn-ghost"
            style={{ padding: "4px 12px" }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: "20px" }}>
          <div style={{ marginBottom: "15px" }}>
            <strong style={{ display: "block", marginBottom: "6px" }}>
              Naziv:
            </strong>
            <div style={{ opacity: 0.8 }}>{selectedPackage.naziv}</div>
          </div>

          <div style={{ marginBottom: "15px" }}>
            <strong style={{ display: "block", marginBottom: "6px" }}>
              Adresa pošiljaoca:
            </strong>
            <div style={{ opacity: 0.8 }}>{selectedPackage.adresaPosiljaoca}</div>
          </div>

          <div style={{ marginBottom: "15px" }}>
            <strong style={{ display: "block", marginBottom: "6px" }}>
              Skladište ID:
            </strong>
            <div style={{ fontWeight: 600 }}>{selectedPackage.skladisteId}</div>
          </div>

          <div style={{ marginBottom: "15px" }}>
            <strong style={{ display: "block", marginBottom: "6px" }}>
              Batch-evi prerade:
            </strong>
            <div
              className="card"
              style={{
                marginTop: "5px",
                padding: "10px",
              }}
            >
              {(() => {
                try {
                  const batchIds = JSON.parse(selectedPackage.parfemiIds || "[]");
                  if (batchIds.length === 0) return "Nema dodeljenih batch-eva";
                  return batchIds
                    .map((id: number) => {
                      const batch = processingBatches.find((b) => b.id === id);
                      return batch
                        ? `${batch.perfumeType} (${batch.bottleCount}×${batch.bottleVolumeMl}ml)`
                        : `Batch ID: ${id}`;
                    })
                    .join(", ");
                } catch {
                  return selectedPackage.parfemiIds;
                }
              })()}
            </div>
          </div>

          <div style={{ marginBottom: "15px" }}>
            <strong style={{ display: "block", marginBottom: "6px" }}>
              Status:
            </strong>
            <div style={{ marginTop: "5px" }}>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 12px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  background:
                    selectedPackage.status === PackageStatus.SPAKOVAN
                      ? "rgba(255, 152, 0, 0.2)"
                      : "rgba(76, 175, 80, 0.2)",
                  color:
                    selectedPackage.status === PackageStatus.SPAKOVAN
                      ? "#ffa726"
                      : "#66bb6a",
                }}
              >
                {selectedPackage.status}
              </span>
            </div>
          </div>

          <div style={{ marginTop: "20px", textAlign: "right" }}>
            <button onClick={onClose} className="btn btn-accent">
              Zatvori
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
