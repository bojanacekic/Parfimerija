import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IStorageAPI } from "../api/storage/IStorageAPI";
import { IProcessingAPI } from "../api/processing/IProcessingAPI";
import { useAuth } from "../hooks/useAuthHook";
import { PackageDTO } from "../models/storage/PackageDTO";
import { WarehouseDTO } from "../models/storage/WarehouseDTO";
import { CreateWarehouseDTO } from "../models/storage/CreateWarehouseDTO";
import { UpdateWarehouseDTO } from "../models/storage/UpdateWarehouseDTO";
import { CreatePackageDTO } from "../models/storage/CreatePackageDTO";
import { UpdatePackageDTO } from "../models/storage/UpdatePackageDTO";
import { StorageInfoDTO } from "../models/storage/StorageInfoDTO";
import { WarehouseCapacityDTO } from "../models/storage/WarehouseCapacityDTO";
import { ProcessedBatchDTO } from "../models/processing/ProcessedBatchDTO";
import { WarehouseList } from "../components/storage/WarehouseList";
import { PackageList } from "../components/storage/PackageList";
import { StorageSendPanel } from "../components/storage/StorageSendPanel";
import { PackageStatus } from "../enums/PackageStatus";

interface StoragePageProps {
  storageAPI: IStorageAPI;
  processing_api: IProcessingAPI;
}

type TabType = "warehouses" | "packages" | "send";

export const StoragePage: React.FC<StoragePageProps> = ({ storageAPI, processing_api }) => {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  // State management
  const [activeTab, setActiveTab] = useState<TabType>("warehouses");
  const [warehouses, setWarehouses] = useState<WarehouseDTO[]>([]);
  const [packages, setPackages] = useState<PackageDTO[]>([]);
  const [storageInfo, setStorageInfo] = useState<StorageInfoDTO | null>(null);
  const [processingBatches, setProcessingBatches] = useState<ProcessedBatchDTO[]>([]);

  const [isLoadingWarehouses, setIsLoadingWarehouses] = useState(false);
  const [isLoadingPackages, setIsLoadingPackages] = useState(false);
  const [isLoadingInfo, setIsLoadingInfo] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Modals state
  const [selectedWarehouse, setSelectedWarehouse] = useState<WarehouseDTO | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<PackageDTO | null>(null);
  const [editingWarehouse, setEditingWarehouse] = useState<WarehouseDTO | null>(null);
  const [editingPackage, setEditingPackage] = useState<PackageDTO | null>(null);
  const [capacityInfo, setCapacityInfo] = useState<WarehouseCapacityDTO | null>(null);

  // Create forms state
  const [showCreateWarehouse, setShowCreateWarehouse] = useState(false);
  const [showCreatePackage, setShowCreatePackage] = useState(false);
  const [newWarehouseData, setNewWarehouseData] = useState<CreateWarehouseDTO>({
    naziv: "",
    lokacija: "",
    maksimalanBrojAmbalaza: 100,
  });
  const [newPackageData, setNewPackageData] = useState<CreatePackageDTO>({
    naziv: "",
    adresaPosiljaoca: "",
    skladisteId: 0,
    parfemiIds: "[]",
    status: PackageStatus.SPAKOVAN,
  });

  // Fetch functions
  const fetchProcessingBatches = async () => {
    if (!token) return;
    try {
      const data = await processing_api.getBatches(token);
      setProcessingBatches(data);
    } catch (err: any) {
      console.error("Error fetching processing batches:", err);
    }
  };

  const fetchWarehouses = async () => {
    if (!token) return;
    try {
      setIsLoadingWarehouses(true);
      setError(null);
      const data = await storageAPI.getAllWarehouses(token);
      setWarehouses(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška pri učitavanju skladišta");
    } finally {
      setIsLoadingWarehouses(false);
    }
  };

  const fetchPackages = async () => {
    if (!token) return;
    try {
      setIsLoadingPackages(true);
      setError(null);
      const data = await storageAPI.getAllPackages(token);
      setPackages(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška pri učitavanju ambalažа");
    } finally {
      setIsLoadingPackages(false);
    }
  };

  const fetchStorageInfo = async () => {
    if (!token) return;
    try {
      setIsLoadingInfo(true);
      setError(null);
      const data = await storageAPI.getStorageInfo(token);
      setStorageInfo(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška pri učitavanju informacija");
    } finally {
      setIsLoadingInfo(false);
    }
  };

  // Initial load
  useEffect(() => {
    if (token) {
      fetchProcessingBatches();
    }
  }, [token]);

  useEffect(() => {
    if (activeTab === "warehouses") {
      fetchWarehouses();
    } else if (activeTab === "packages") {
      fetchPackages();
    } else if (activeTab === "send") {
      fetchStorageInfo();
      fetchPackages();
    }
  }, [activeTab, token]);

  // Warehouse operations
  const handleCreateWarehouse = async () => {
    if (!token) return;
    try {
      await storageAPI.createWarehouse(token, newWarehouseData);
      setSuccess("Skladište uspešno kreirano");
      setShowCreateWarehouse(false);
      setNewWarehouseData({ naziv: "", lokacija: "", maksimalanBrojAmbalaza: 100 });
      fetchWarehouses();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška pri kreiranju skladišta");
    }
  };

  const handleUpdateWarehouse = async () => {
    if (!token || !editingWarehouse) return;
    try {
      const updateData: UpdateWarehouseDTO = {
        naziv: editingWarehouse.naziv,
        lokacija: editingWarehouse.lokacija,
        maksimalanBrojAmbalaza: editingWarehouse.maksimalanBrojAmbalaza,
      };
      await storageAPI.updateWarehouse(token, editingWarehouse.id, updateData);
      setSuccess(`Skladište #${editingWarehouse.id} uspešno ažurirano`);
      setEditingWarehouse(null);
      fetchWarehouses();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška pri ažuriranju skladišta");
    }
  };

  const handleDeleteWarehouse = async (id: number) => {
    if (!token) return;
    if (!window.confirm(`Da li ste sigurni da želite da obrišete skladište #${id}?`)) {
      return;
    }
    try {
      await storageAPI.deleteWarehouse(token, id);
      setSuccess(`Skladište #${id} uspešno obrisano`);
      fetchWarehouses();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška pri brisanju skladišta");
    }
  };

  const handleCheckCapacity = async (id: number) => {
    if (!token) return;
    try {
      const data = await storageAPI.getWarehouseCapacity(token, id);
      setCapacityInfo(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška pri proveri kapaciteta");
    }
  };

  // Package operations
  const handleCreatePackage = async () => {
    if (!token) return;
    try {
      await storageAPI.createPackage(token, newPackageData);
      setSuccess("Ambalaža uspešno kreirana");
      setShowCreatePackage(false);
      setNewPackageData({
        naziv: "",
        adresaPosiljaoca: "",
        skladisteId: 0,
        parfemiIds: "[]",
        status: PackageStatus.SPAKOVAN,
      });
      fetchPackages();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška pri kreiranju ambalaže");
    }
  };

  const handleUpdatePackage = async () => {
    if (!token || !editingPackage) return;
    try {
      const updateData: UpdatePackageDTO = {
        naziv: editingPackage.naziv,
        adresaPosiljaoca: editingPackage.adresaPosiljaoca,
        skladisteId: editingPackage.skladisteId,
        parfemiIds: editingPackage.parfemiIds,
        status: editingPackage.status,
      };
      await storageAPI.updatePackage(token, editingPackage.id, updateData);
      setSuccess(`Ambalaža #${editingPackage.id} uspešno ažurirana`);
      setEditingPackage(null);
      fetchPackages();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška pri ažuriranju ambalaže");
    }
  };

  const handleDeletePackage = async (id: number) => {
    if (!token) return;
    if (!window.confirm(`Da li ste sigurni da želite da obrišete ambalažu #${id}?`)) {
      return;
    }
    try {
      await storageAPI.deletePackage(token, id);
      setSuccess(`Ambalaža #${id} uspešno obrisana`);
      fetchPackages();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška pri brisanju ambalaže");
    }
  };

  // Send packages operation
  const handleSendPackages = async (brojAmbalaza: number) => {
    if (!token) return;
    try {
      const result = await storageAPI.sendPackages(token, { brojAmbalaza });
      setSuccess(
        `Uspešno poslato ${result.totalSent} ambalaž${result.totalSent === 1 ? 'a' : 'e/a'} (${result.serviceType})`
      );
      fetchPackages();
      setTimeout(() => setSuccess(null), 5000);
    } catch (err: any) {
      throw err;
    }
  };

  const handleBack = () => {
    navigate("/dashboard");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f5f5", padding: "20px" }}>
    {/* Header */}
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "20px",
        padding: "20px",
        background: "white",
        borderRadius: "8px",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
      }}
    >
      <div>
        <h1 style={{ margin: 0, color: "#1976d2" }}>📦 Skladištenje</h1>
        <p style={{ margin: "5px 0 0 0", color: "#333", fontSize: "14px" }}> {/* ← PROMENJENO: #666 → #333 */}
          Korisnik: <strong style={{ color: "#000" }}>{user?.username}</strong> | Uloga: <strong style={{ color: "#000" }}>{user?.role}</strong>
        </p>
      </div>
      <button
        onClick={handleBack}
        style={{
          padding: "10px 20px",
          fontSize: "14px",
          background: "#e0e0e0",
          color: "#222",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontWeight: 600,
        }}
      >
        ← Nazad na Dashboard
      </button>
    </div>

      {/* Notifications */}
      {error && (
        <div
          style={{
            background: "#ffebee",
            color: "#d32f2f",
            padding: "15px 20px",
            marginBottom: "20px",
            borderRadius: "6px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {error}
          <button
            onClick={() => setError(null)}
            style={{
              background: "transparent",
              border: "none",
              color: "#d32f2f",
              fontSize: "20px",
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div
          style={{
            background: "#e8f5e9",
            color: "#2e7d32",
            padding: "15px 20px",
            marginBottom: "20px",
            borderRadius: "6px",
          }}
        >
          {success}
        </div>
      )}

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "20px",
        }}
      >
        <button
          onClick={() => setActiveTab("warehouses")}
          style={{
            padding: "12px 24px",
            fontSize: "16px",
            background: activeTab === "warehouses" ? "#1976d2" : "white",
            color: activeTab === "warehouses" ? "white" : "#222",
            border: "2px solid #1976d2",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          🏢 Skladišta
        </button>

        <button
          onClick={() => setActiveTab("packages")}
          style={{
            padding: "12px 24px",
            fontSize: "16px",
            background: activeTab === "packages" ? "#1976d2" : "white",
            color: activeTab === "packages" ? "white" : "#222",
            border: "2px solid #1976d2",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          📦 Ambalaže
        </button>

        <button
          onClick={() => setActiveTab("send")}
          style={{
            padding: "12px 24px",
            fontSize: "16px",
            background: activeTab === "send" ? "#4caf50" : "white",
            color: activeTab === "send" ? "white" : "#222",
            border: "2px solid #4caf50",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          🚚 Slanje
        </button>
      </div>

      {/* Tab Content */}
      <div
        style={{
          background: "white",
          borderRadius: "8px",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
        }}
      >
        {/* WAREHOUSES TAB */}
        {activeTab === "warehouses" && (
          <div>
            {(user?.role === "SALES_MANAGER" || user?.role === "ADMIN") && (
              <div style={{ padding: "20px", borderBottom: "2px solid #e0e0e0" }}>
                <button
                  onClick={() => setShowCreateWarehouse(true)}
                  style={{
                    padding: "10px 20px",
                    fontSize: "14px",
                    background: "#4caf50",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  ➕ Kreiraj novo skladište
                </button>
              </div>
            )}

            <WarehouseList
              warehouses={warehouses}
              isLoading={isLoadingWarehouses}
              onView={setSelectedWarehouse}
              onEdit={(user?.role === "SALES_MANAGER" || user?.role === "ADMIN") ? setEditingWarehouse : undefined}
              onDelete={user?.role === "ADMIN" ? handleDeleteWarehouse : undefined}
              onCheckCapacity={handleCheckCapacity}
            />
          </div>
        )}

        {/* PACKAGES TAB */}
        {activeTab === "packages" && (
          <div>
            {(user?.role === "SALES_MANAGER" || user?.role === "ADMIN") && (
              <div style={{ padding: "20px", borderBottom: "2px solid #e0e0e0" }}>
                <button
                  onClick={() => setShowCreatePackage(true)}
                  style={{
                    padding: "10px 20px",
                    fontSize: "14px",
                    background: "#4caf50",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  ➕ Kreiraj novu ambalažu
                </button>
              </div>
            )}

            <PackageList
              packages={packages}
              isLoading={isLoadingPackages}
              onView={setSelectedPackage}
              onEdit={(user?.role === "SALES_MANAGER" || user?.role === "ADMIN") ? setEditingPackage : undefined}
              onDelete={user?.role === "ADMIN" ? handleDeletePackage : undefined}
            />
          </div>
        )}

        {/* SEND TAB */}
        {activeTab === "send" && (
          <div style={{ padding: "20px" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 2fr",
                gap: "20px",
              }}
            >
              <StorageSendPanel
                storageInfo={storageInfo}
                isLoading={isLoadingInfo}
                onSend={handleSendPackages}
                availablePackagesCount={
                  packages.filter((p) => p.status === PackageStatus.SPAKOVAN).length
                }
              />

              <div>
                <h3 style={{ marginTop: 0, color: "#222" }}>
                  Dostupne ambalaže (SPAKOVAN status)
                </h3>
                <PackageList
                  packages={packages.filter((p) => p.status === PackageStatus.SPAKOVAN)}
                  isLoading={isLoadingPackages}
                  onView={setSelectedPackage}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODALS - View Warehouse Details */}
      {selectedWarehouse && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setSelectedWarehouse(null)}
        >
          <div
            style={{
              width: "600px",
              maxWidth: "90%",
              background: "white",
              borderRadius: "8px",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                background: "#1976d2",
                padding: "15px 20px",
                borderTopLeftRadius: "6px",
                borderTopRightRadius: "6px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ color: "white", fontWeight: 700, fontSize: "16px" }}>
                Detalji skladišta #{selectedWarehouse.id}
              </span>
              <button
                onClick={() => setSelectedWarehouse(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "white",
                  fontSize: "20px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "15px" }}>
                <strong style={{ color: "#222" }}>Naziv:</strong>
                <div style={{ marginTop: "5px", color: "#444" }}>{selectedWarehouse.naziv}</div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <strong style={{ color: "#222" }}>Lokacija:</strong>
                <div style={{ marginTop: "5px", color: "#444" }}>{selectedWarehouse.lokacija}</div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <strong style={{ color: "#222" }}>Maksimalan broj ambalažа:</strong>
                <div style={{ marginTop: "5px", color: "#444", fontWeight: 600, fontSize: "18px" }}>
                  {selectedWarehouse.maksimalanBrojAmbalaza}
                </div>
              </div>

              <div style={{ marginTop: "20px", textAlign: "right" }}>
                <button
                  onClick={() => setSelectedWarehouse(null)}
                  style={{
                    background: "#1976d2",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  Zatvori
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODALS - View Package Details */}
      {selectedPackage && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setSelectedPackage(null)}
        >
          <div
            style={{
              width: "600px",
              maxWidth: "90%",
              background: "white",
              borderRadius: "8px",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                background: "#1976d2",
                padding: "15px 20px",
                borderTopLeftRadius: "6px",
                borderTopRightRadius: "6px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ color: "white", fontWeight: 700, fontSize: "16px" }}>
                Detalji ambalaže #{selectedPackage.id}
              </span>
              <button
                onClick={() => setSelectedPackage(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "white",
                  fontSize: "20px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "15px" }}>
                <strong style={{ color: "#222" }}>Naziv:</strong>
                <div style={{ marginTop: "5px", color: "#444" }}>{selectedPackage.naziv}</div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <strong style={{ color: "#222" }}>Adresa pošiljaoca:</strong>
                <div style={{ marginTop: "5px", color: "#444" }}>{selectedPackage.adresaPosiljaoca}</div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <strong style={{ color: "#222" }}>Skladište ID:</strong>
                <div style={{ marginTop: "5px", color: "#444", fontWeight: 600 }}>
                  {selectedPackage.skladisteId}
                </div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <strong style={{ color: "#222" }}>Batch-evi prerade:</strong>
                <div
                  style={{
                    marginTop: "5px",
                    padding: "10px",
                    background: "#f5f5f5",
                    borderRadius: "4px",
                    color: "#444",
                  }}
                >
                  {(() => {
                    try {
                      const batchIds = JSON.parse(selectedPackage.parfemiIds || "[]");
                      if (batchIds.length === 0) return "Nema dodeljenih batch-eva";
                      return batchIds.map((id: number) => {
                        const batch = processingBatches.find(b => b.id === id);
                        return batch 
                          ? `${batch.perfumeType} (${batch.bottleCount}×${batch.bottleVolumeMl}ml)`
                          : `Batch ID: ${id}`;
                      }).join(", ");
                    } catch {
                      return selectedPackage.parfemiIds;
                    }
                  })()}
                </div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <strong style={{ color: "#222" }}>Status:</strong>
                <div style={{ marginTop: "5px" }}>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "4px 12px",
                      borderRadius: "12px",
                      fontSize: "12px",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      background:
                        selectedPackage.status === PackageStatus.SPAKOVAN
                          ? "#fff3e0"
                          : "#e8f5e9",
                      color:
                        selectedPackage.status === PackageStatus.SPAKOVAN
                          ? "#f57c00"
                          : "#2e7d32",
                    }}
                  >
                    {selectedPackage.status}
                  </span>
                </div>
              </div>

              <div style={{ marginTop: "20px", textAlign: "right" }}>
                <button
                  onClick={() => setSelectedPackage(null)}
                  style={{
                    background: "#1976d2",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  Zatvori
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODALS - Capacity Info */}
      {capacityInfo && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setCapacityInfo(null)}
        >
          <div
            style={{
              width: "500px",
              maxWidth: "90%",
              background: "white",
              borderRadius: "8px",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                background: "#9c27b0",
                padding: "15px 20px",
                borderTopLeftRadius: "6px",
                borderTopRightRadius: "6px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ color: "white", fontWeight: 700, fontSize: "16px" }}>
                Kapacitet skladišta #{capacityInfo.warehouseId}
              </span>
              <button
                onClick={() => setCapacityInfo(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "white",
                  fontSize: "20px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: "30px", textAlign: "center" }}>
              <div style={{ fontSize: "18px", color: "#666", marginBottom: "15px" }}>
                Dostupan kapacitet:
              </div>
              <div
                style={{
                  fontSize: "48px",
                  fontWeight: 700,
                  color: capacityInfo.availableCapacity > 0 ? "#4caf50" : "#d32f2f",
                }}
              >
                {capacityInfo.availableCapacity}
              </div>
              <div style={{ fontSize: "16px", color: "#888", marginTop: "10px" }}>
                slobodnih mesta za ambalaže
              </div>

              <div style={{ marginTop: "30px" }}>
                <button
                  onClick={() => setCapacityInfo(null)}
                  style={{
                    background: "#9c27b0",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  Zatvori
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE WAREHOUSE MODAL */}
      {showCreateWarehouse && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setShowCreateWarehouse(false)}
        >
          <div
            style={{
              width: "600px",
              maxWidth: "90%",
              background: "white",
              borderRadius: "8px",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                background: "#4caf50",
                padding: "15px 20px",
                borderTopLeftRadius: "6px",
                borderTopRightRadius: "6px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ color: "white", fontWeight: 700, fontSize: "16px" }}>
                ➕ Kreiraj novo skladište
              </span>
              <button
                onClick={() => setShowCreateWarehouse(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "white",
                  fontSize: "20px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Naziv skladišta:
                </label>
                <input
                  type="text"
                  value={newWarehouseData.naziv}
                  onChange={(e) =>
                    setNewWarehouseData({ ...newWarehouseData, naziv: e.target.value })
                  }
                  placeholder="Unesite naziv..."
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "14px",
                    border: "2px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Lokacija:
                </label>
                <input
                  type="text"
                  value={newWarehouseData.lokacija}
                  onChange={(e) =>
                    setNewWarehouseData({ ...newWarehouseData, lokacija: e.target.value })
                  }
                  placeholder="Unesite lokaciju..."
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "14px",
                    border: "2px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Maksimalan broj ambalažа:
                </label>
                <input
                  type="number"
                  min="1"
                  value={newWarehouseData.maksimalanBrojAmbalaza}
                  onChange={(e) =>
                    setNewWarehouseData({
                      ...newWarehouseData,
                      maksimalanBrojAmbalaza: Number(e.target.value),
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "14px",
                    border: "2px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              <div
                style={{
                  marginTop: "20px",
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                }}
              >
                <button
                  onClick={() => setShowCreateWarehouse(false)}
                  style={{
                    background: "#e0e0e0",
                    color: "#222",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  Otkaži
                </button>
                <button
                  onClick={handleCreateWarehouse}
                  disabled={
                    !newWarehouseData.naziv.trim() ||
                    !newWarehouseData.lokacija.trim() ||
                    newWarehouseData.maksimalanBrojAmbalaza <= 0
                  }
                  style={{
                    background:
                      !newWarehouseData.naziv.trim() ||
                      !newWarehouseData.lokacija.trim() ||
                      newWarehouseData.maksimalanBrojAmbalaza <= 0
                        ? "#ccc"
                        : "#4caf50",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor:
                      !newWarehouseData.naziv.trim() ||
                      !newWarehouseData.lokacija.trim() ||
                      newWarehouseData.maksimalanBrojAmbalaza <= 0
                        ? "not-allowed"
                        : "pointer",
                    fontWeight: 600,
                  }}
                >
                  Sačuvaj
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT WAREHOUSE MODAL */}
      {editingWarehouse && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setEditingWarehouse(null)}
        >
          <div
            style={{
              width: "600px",
              maxWidth: "90%",
              background: "white",
              borderRadius: "8px",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                background: "#f57c00",
                padding: "15px 20px",
                borderTopLeftRadius: "6px",
                borderTopRightRadius: "6px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ color: "white", fontWeight: 700, fontSize: "16px" }}>
                ✏️ Izmeni skladište #{editingWarehouse.id}
              </span>
              <button
                onClick={() => setEditingWarehouse(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "white",
                  fontSize: "20px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Naziv skladišta:
                </label>
                <input
                  type="text"
                  value={editingWarehouse.naziv}
                  onChange={(e) =>
                    setEditingWarehouse({ ...editingWarehouse, naziv: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "14px",
                    border: "2px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Lokacija:
                </label>
                <input
                  type="text"
                  value={editingWarehouse.lokacija}
                  onChange={(e) =>
                    setEditingWarehouse({ ...editingWarehouse, lokacija: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "14px",
                    border: "2px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Maksimalan broj ambalažа:
                </label>
                <input
                  type="number"
                  min="1"
                  value={editingWarehouse.maksimalanBrojAmbalaza}
                  onChange={(e) =>
                    setEditingWarehouse({
                      ...editingWarehouse,
                      maksimalanBrojAmbalaza: Number(e.target.value),
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "14px",
                    border: "2px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              <div
                style={{
                  marginTop: "20px",
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                }}
              >
                <button
                  onClick={() => setEditingWarehouse(null)}
                  style={{
                    background: "#e0e0e0",
                    color: "#222",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  Otkaži
                </button>
                <button
                  onClick={handleUpdateWarehouse}
                  disabled={
                    !editingWarehouse.naziv.trim() ||
                    !editingWarehouse.lokacija.trim() ||
                    editingWarehouse.maksimalanBrojAmbalaza <= 0
                  }
                  style={{
                    background:
                      !editingWarehouse.naziv.trim() ||
                      !editingWarehouse.lokacija.trim() ||
                      editingWarehouse.maksimalanBrojAmbalaza <= 0
                        ? "#ccc"
                        : "#4caf50",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor:
                      !editingWarehouse.naziv.trim() ||
                      !editingWarehouse.lokacija.trim() ||
                      editingWarehouse.maksimalanBrojAmbalaza <= 0
                        ? "not-allowed"
                        : "pointer",
                    fontWeight: 600,
                  }}
                >
                  Sačuvaj
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE PACKAGE MODAL */}
      {showCreatePackage && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            overflow: "auto",
          }}
          onClick={() => setShowCreatePackage(false)}
        >
          <div
            style={{
              width: "700px",
              maxWidth: "90%",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "white",
              borderRadius: "8px",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                background: "#4caf50",
                padding: "15px 20px",
                borderTopLeftRadius: "6px",
                borderTopRightRadius: "6px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ color: "white", fontWeight: 700, fontSize: "16px" }}>
                ➕ Kreiraj novu ambalažu
              </span>
              <button
                onClick={() => setShowCreatePackage(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "white",
                  fontSize: "20px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Naziv ambalaže:
                </label>
                <input
                  type="text"
                  value={newPackageData.naziv}
                  onChange={(e) =>
                    setNewPackageData({ ...newPackageData, naziv: e.target.value })
                  }
                  placeholder="Unesite naziv..."
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "14px",
                    border: "2px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Adresa pošiljaoca:
                </label>
                <input
                  type="text"
                  value={newPackageData.adresaPosiljaoca}
                  onChange={(e) =>
                    setNewPackageData({
                      ...newPackageData,
                      adresaPosiljaoca: e.target.value,
                    })
                  }
                  placeholder="Unesite adresu..."
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "14px",
                    border: "2px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Skladište:
                </label>
                <select
                  value={newPackageData.skladisteId}
                  onChange={(e) =>
                    setNewPackageData({
                      ...newPackageData,
                      skladisteId: Number(e.target.value),
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "14px",
                    border: "2px solid #ccc",
                    borderRadius: "4px",
                  }}
                >
                  <option value={0}>Izaberite skladište...</option>
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.naziv} (ID: {w.id}) - {w.lokacija}
                    </option>
                  ))}
                </select>
              </div>

              {/* BATCH-EVI PRERADE */}
              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Izaberite batch-eve prerade:
                </label>

                {processingBatches.length === 0 ? (
                  <div
                    style={{
                      padding: "20px",
                      background: "#fff3e0",
                      borderRadius: "4px",
                      textAlign: "center",
                      color: "#f57c00",
                      fontSize: "14px",
                    }}
                  >
                    ⚠️ Nema dostupnih batch-eva prerade.
                    <br />
                    Prvo pokrenite preradu na stranici Production.
                  </div>
                ) : (
                  <>
                    <select
                      multiple
                      size={8}
                      value={JSON.parse(newPackageData.parfemiIds || "[]")}
                      onChange={(e) => {
                        const selected = Array.from(
                          e.target.selectedOptions,
                          (option) => Number(option.value)
                        );
                        setNewPackageData({
                          ...newPackageData,
                          parfemiIds: JSON.stringify(selected),
                        });
                      }}
                      style={{
                        width: "100%",
                        padding: "10px",
                        fontSize: "14px",
                        border: "2px solid #ccc",
                        borderRadius: "4px",
                      }}
                    >
                      {processingBatches.map((batch) => (
                        <option key={batch.id} value={batch.id}>
                          {batch.perfumeType} - {batch.bottleCount} bočica ×{" "}
                          {batch.bottleVolumeMl}ml (ID: {batch.id})
                        </option>
                      ))}
                    </select>
                    <div
                      style={{
                        marginTop: "8px",
                        fontSize: "12px",
                        color: "#666",
                      }}
                    >
                      💡 Drži CTRL (ili CMD) i klikni da izabereš više batch-eva
                    </div>
                    <div
                      style={{
                        marginTop: "8px",
                        fontSize: "13px",
                        color: "#1565c0",
                      }}
                    >
                      Izabrano batch-eva:{" "}
                      <strong>
                        {JSON.parse(newPackageData.parfemiIds || "[]").length}
                      </strong>
                    </div>
                  </>
                )}
              </div>

              {/* INFO - Automatski status */}
              <div
                style={{
                  padding: "12px",
                  background: "#e3f2fd",
                  borderRadius: "4px",
                  fontSize: "13px",
                  color: "#1565c0",
                  marginBottom: "15px",
                }}
              >
                💡 <strong>Status:</strong> Nova ambalaža će automatski biti kreirana sa statusom{" "}
                <strong>SPAKOVAN</strong>. Status se menja u <strong>POSLAT</strong> kada pošaljete ambalažu na tab "Slanje".
              </div>

              <div
                style={{
                  marginTop: "20px",
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                }}
              >
                <button
                  onClick={() => setShowCreatePackage(false)}
                  style={{
                    background: "#e0e0e0",
                    color: "#222",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  Otkaži
                </button>
                <button
                  onClick={handleCreatePackage}
                  disabled={
                    !newPackageData.naziv.trim() ||
                    !newPackageData.adresaPosiljaoca.trim() ||
                    newPackageData.skladisteId <= 0 ||
                    JSON.parse(newPackageData.parfemiIds || "[]").length === 0
                  }
                  style={{
                    background:
                      !newPackageData.naziv.trim() ||
                      !newPackageData.adresaPosiljaoca.trim() ||
                      newPackageData.skladisteId <= 0 ||
                      JSON.parse(newPackageData.parfemiIds || "[]").length === 0
                        ? "#ccc"
                        : "#4caf50",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor:
                      !newPackageData.naziv.trim() ||
                      !newPackageData.adresaPosiljaoca.trim() ||
                      newPackageData.skladisteId <= 0 ||
                      JSON.parse(newPackageData.parfemiIds || "[]").length === 0
                        ? "not-allowed"
                        : "pointer",
                    fontWeight: 600,
                  }}
                >
                  Sačuvaj
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PACKAGE MODAL */}
      {editingPackage && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            overflow: "auto",
          }}
          onClick={() => setEditingPackage(null)}
        >
          <div
            style={{
              width: "700px",
              maxWidth: "90%",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "white",
              borderRadius: "8px",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                background: "#f57c00",
                padding: "15px 20px",
                borderTopLeftRadius: "6px",
                borderTopRightRadius: "6px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ color: "white", fontWeight: 700, fontSize: "16px" }}>
                ✏️ Izmeni ambalažu #{editingPackage.id}
              </span>
              <button
                onClick={() => setEditingPackage(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "white",
                  fontSize: "20px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Naziv ambalaže:
                </label>
                <input
                  type="text"
                  value={editingPackage.naziv}
                  onChange={(e) =>
                    setEditingPackage({ ...editingPackage, naziv: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "14px",
                    border: "2px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Adresa pošiljaoca:
                </label>
                <input
                  type="text"
                  value={editingPackage.adresaPosiljaoca}
                  onChange={(e) =>
                    setEditingPackage({
                      ...editingPackage,
                      adresaPosiljaoca: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "14px",
                    border: "2px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Skladište:
                </label>
                <select
                  value={editingPackage.skladisteId}
                  onChange={(e) =>
                    setEditingPackage({
                      ...editingPackage,
                      skladisteId: Number(e.target.value),
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "14px",
                    border: "2px solid #ccc",
                    borderRadius: "4px",
                  }}
                >
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.naziv} (ID: {w.id}) - {w.lokacija}
                    </option>
                  ))}
                </select>
              </div>

              {/* BATCH-EVI PRERADE */}
              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Izaberite batch-eve prerade:
                </label>

                {processingBatches.length === 0 ? (
                  <div
                    style={{
                      padding: "20px",
                      background: "#fff3e0",
                      borderRadius: "4px",
                      textAlign: "center",
                      color: "#f57c00",
                      fontSize: "14px",
                    }}
                  >
                    ⚠️ Nema dostupnih batch-eva prerade.
                  </div>
                ) : (
                  <>
                    <select
                      multiple
                      size={8}
                      value={JSON.parse(editingPackage.parfemiIds || "[]")}
                      onChange={(e) => {
                        const selected = Array.from(
                          e.target.selectedOptions,
                          (option) => Number(option.value)
                        );
                        setEditingPackage({
                          ...editingPackage,
                          parfemiIds: JSON.stringify(selected),
                        });
                      }}
                      style={{
                        width: "100%",
                        padding: "10px",
                        fontSize: "14px",
                        border: "2px solid #ccc",
                        borderRadius: "4px",
                      }}
                    >
                      {processingBatches.map((batch) => (
                        <option key={batch.id} value={batch.id}>
                          {batch.perfumeType} - {batch.bottleCount} bočica ×{" "}
                          {batch.bottleVolumeMl}ml (ID: {batch.id})
                        </option>
                      ))}
                    </select>
                    <div
                      style={{
                        marginTop: "8px",
                        fontSize: "12px",
                        color: "#666",
                      }}
                    >
                      💡 Drži CTRL (ili CMD) i klikni da izabereš više batch-eva
                    </div>
                    <div
                      style={{
                        marginTop: "8px",
                        fontSize: "13px",
                        color: "#1565c0",
                      }}
                    >
                      Izabrano batch-eva:{" "}
                      <strong>
                        {JSON.parse(editingPackage.parfemiIds || "[]").length}
                      </strong>
                    </div>
                  </>
                )}
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    color: "#222",
                  }}
                >
                  Status:
                </label>
                <select
                  value={editingPackage.status}
                  onChange={(e) =>
                    setEditingPackage({
                      ...editingPackage,
                      status: e.target.value as PackageStatus,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "14px",
                    border: "2px solid #ccc",
                    borderRadius: "4px",
                  }}
                >
                  <option value={PackageStatus.SPAKOVAN}>SPAKOVAN</option>
                  <option value={PackageStatus.POSLAT}>POSLAT</option>
                </select>
              </div>

              <div
                style={{
                  marginTop: "20px",
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                }}
              >
                <button
                  onClick={() => setEditingPackage(null)}
                  style={{
                    background: "#e0e0e0",
                    color: "#222",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  Otkaži
                </button>
                <button
                  onClick={handleUpdatePackage}
                  disabled={
                    !editingPackage.naziv.trim() ||
                    !editingPackage.adresaPosiljaoca.trim() ||
                    editingPackage.skladisteId <= 0 ||
                    JSON.parse(editingPackage.parfemiIds || "[]").length === 0
                  }
                  style={{
                    background:
                      !editingPackage.naziv.trim() ||
                      !editingPackage.adresaPosiljaoca.trim() ||
                      editingPackage.skladisteId <= 0 ||
                      JSON.parse(editingPackage.parfemiIds || "[]").length === 0
                        ? "#ccc"
                        : "#4caf50",
                    color: "white",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: "4px",
                    cursor:
                      !editingPackage.naziv.trim() ||
                      !editingPackage.adresaPosiljaoca.trim() ||
                      editingPackage.skladisteId <= 0 ||
                      JSON.parse(editingPackage.parfemiIds || "[]").length === 0
                        ? "not-allowed"
                        : "pointer",
                    fontWeight: 600,
                  }}
                >
                  Sačuvaj
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};