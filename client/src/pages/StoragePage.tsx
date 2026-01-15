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
import { ProcessedBatchDTO } from "../models/processing/ProcessedBatchDTO";
import { WarehouseList } from "../components/storage/WarehouseList";
import { PackageList } from "../components/storage/PackageList";
import { StorageSendPanel } from "../components/storage/StorageSendPanel";
import { PackageStatus } from "../enums/PackageStatus";
import axios, { AxiosError } from "axios";

const getErrorMessage = (
  err: Error | AxiosError | { message: string; response?: { data?: { message?: string } } }
): string => {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.message || err.message;
  }
  return err.message;
};

interface StoragePageProps {
  storageAPI: IStorageAPI;
  processing_api: IProcessingAPI;
}

type TabType = "warehouses" | "packages" | "send";

export const StoragePage: React.FC<StoragePageProps> = ({ storageAPI, processing_api }) => {
  const { token, user } = useAuth();
  const navigate = useNavigate();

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

  const [selectedWarehouse, setSelectedWarehouse] = useState<WarehouseDTO | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<PackageDTO | null>(null);
  const [editingWarehouse, setEditingWarehouse] = useState<WarehouseDTO | null>(null);
  const [editingPackage, setEditingPackage] = useState<PackageDTO | null>(null);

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

  const getWarehouseAvailableCapacity = (warehouseId: number): number => {
    const warehouse = warehouses.find(w => w.id === warehouseId);
    if (!warehouse) return 0;

    const currentPackages = packages.filter(p => p.skladisteId === warehouseId).length;
    return warehouse.maksimalanBrojAmbalaza - currentPackages;
  };

  const getWarehouseCapacityInfo = (warehouseId: number) => {
    const warehouse = warehouses.find(w => w.id === warehouseId);

    if (!warehouse) {
      return {
        current: 0,
        max: 0,
        available: 0,
        isFull: true
      };
    }

    const current = packages.filter(p => p.skladisteId === warehouseId).length;
    const max = warehouse.maksimalanBrojAmbalaza;
    const available = max - current;
    const isFull = available <= 0;

    return { current, max, available, isFull };
  };

  const isBatchAlreadyUsed = (batchId: number, excludePackageId?: number): boolean => {
    return packages.some(pkg => {
      if (excludePackageId && pkg.id === excludePackageId) return false;
      try {
        const batchIds = JSON.parse(pkg.parfemiIds || "[]");
        return batchIds.includes(batchId);
      } catch {
        return false;
      }
    });
  };

  const fetchProcessingBatches = async () => {
    if (!token) return;
    try {
      const data = await processing_api.getBatches(token);
      setProcessingBatches(data);
    } catch (err) {
      console.error(getErrorMessage(err as Error));
    }
  };

  const fetchWarehouses = async () => {
    if (!token) return;
    try {
      setIsLoadingWarehouses(true);
      setError(null);
      const data = await storageAPI.getAllWarehouses(token);
      setWarehouses(data);
    } catch (err) {
      setError(getErrorMessage(err as Error));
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
    } catch (err) {
      setError(getErrorMessage(err as Error));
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
    } catch (err) {
      setError(getErrorMessage(err as Error));
    } finally {
      setIsLoadingInfo(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProcessingBatches();
      fetchPackages();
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

  const handleCreateWarehouse = async () => {
    if (!token) return;
    try {
      await storageAPI.createWarehouse(token, newWarehouseData);
      setSuccess("Skladište uspešno kreirano");
      setShowCreateWarehouse(false);
      setNewWarehouseData({ naziv: "", lokacija: "", maksimalanBrojAmbalaza: 100 });
      fetchWarehouses();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Greška pri kreiranju skladišta");
      }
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
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Greška pri ažuriranju skladišta");
      }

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
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Greška pri brisanju skladišta");
      }

    }
  };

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
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Greška pri kreiranju ambalaže");
      }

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
      };
      await storageAPI.updatePackage(token, editingPackage.id, updateData);
      setSuccess(`Ambalaža #${editingPackage.id} uspešno ažurirana`);
      setEditingPackage(null);
      fetchPackages();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Greška pri azuriranju ambalaže");
      }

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
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Greška pri brisanju ambalaže");
      }

    }
  };

  const handleSendPackages = async (brojAmbalaza: number) => {
    if (!token) return;
    try {
      const result = await storageAPI.sendPackages(token, { brojAmbalaza });
      setSuccess(
        `Uspešno poslato ${result.totalSent} ambalaž${result.totalSent === 1 ? 'a' : 'e/a'} (${result.serviceType})`
      );
      fetchPackages();
      setTimeout(() => setSuccess(null), 5000);
    } catch (err) {
      throw err;
    }
  };

  const handleBack = () => {
    navigate("/dashboard");
  };

  return (
    <div style={{ minHeight: "100vh", padding: "30px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <div>
          <h1 style={{ margin: 0 }}>📦 Skladištenje</h1>
          <p style={{ margin: "5px 0 0 0", opacity: 0.8, fontSize: "14px" }}>
            Korisnik: <strong>{user?.username}</strong> | Uloga: <strong>{user?.role}</strong>
          </p>
        </div>
        <button onClick={handleBack} className="btn btn-ghost">
          ← Nazad na Dashboard
        </button>
      </div>
      

      {error && (
        <div
          className="card"
          style={{
            padding: "12px 20px",
            marginBottom: "20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "rgba(244, 67, 54, 0.15)",
            borderLeft: "4px solid #ef5350",
          }}
        >
          <span style={{ color: "#ef5350", fontWeight: 600 }}>{error}</span>
          <button
            onClick={() => setError(null)}
            className="btn btn-ghost"
            style={{ padding: "4px 12px" }}
          >
            ✕
          </button>
        </div>
      )}

      {success && (
        <div
          className="card"
          style={{
            padding: "12px 20px",
            marginBottom: "20px",
            backgroundColor: "rgba(76, 175, 80, 0.15)",
            borderLeft: "4px solid #66bb6a",
          }}
        >
          <span style={{ color: "#66bb6a", fontWeight: 600 }}>{success}</span>
        </div>
      )}

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button
          onClick={() => setActiveTab("warehouses")}
          className={activeTab === "warehouses" ? "btn btn-accent" : "btn btn-standard"}
          style={{ padding: "12px 24px", fontSize: "16px", fontWeight: 600 }}
        >
          🏢 Skladišta
        </button>

        <button
          onClick={() => setActiveTab("packages")}
          className={activeTab === "packages" ? "btn btn-accent" : "btn btn-standard"}
          style={{ padding: "12px 24px", fontSize: "16px", fontWeight: 600 }}
        >
          📦 Ambalaže
        </button>

        <button
          onClick={() => setActiveTab("send")}
          className={activeTab === "send" ? "btn btn-accent" : "btn btn-standard"}
          style={{ padding: "12px 24px", fontSize: "16px", fontWeight: 600 }}
        >
          🚚 Slanje
        </button>
      </div>

      <div className="card">
        {activeTab === "warehouses" && (
          <div>
            {(user?.role === "SALES_MANAGER" || user?.role === "ADMIN") && (
              <div
                style={{
                  padding: "20px",
                  borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
                }}
              >
                <button
                  onClick={() => setShowCreateWarehouse(true)}
                  className="btn btn-accent"
                  style={{ padding: "10px 20px", fontSize: "14px" }}
                >
                  ➕ Kreiraj novo skladište
                </button>
              </div>
            )}

            <WarehouseList
              warehouses={warehouses}
              packages={packages}
              isLoading={isLoadingWarehouses}
              onView={setSelectedWarehouse}
              onEdit={(user?.role === "SALES_MANAGER" || user?.role === "ADMIN") ? setEditingWarehouse : undefined}
              onDelete={user?.role === "SALES_MANAGER" ? handleDeleteWarehouse : undefined}
            />
          </div>
        )}

        {activeTab === "packages" && (
          <div>
            {(user?.role === "SALES_MANAGER" || user?.role === "ADMIN") && (
              <div
                style={{
                  padding: "20px",
                  borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
                }}
              >
                <button
                  onClick={() => setShowCreatePackage(true)}
                  className="btn btn-accent"
                  style={{ padding: "10px 20px", fontSize: "14px" }}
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
              onDelete={user?.role === "SALES_MANAGER" ? handleDeletePackage : undefined}
            />
          </div>
        )}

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
                <h3 style={{ marginTop: 0 }}>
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

      {selectedWarehouse && (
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
          onClick={() => setSelectedWarehouse(null)}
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
              <h3 style={{ margin: 0 }}>
                Detalji skladišta #{selectedWarehouse.id}
              </h3>
              <button
                onClick={() => setSelectedWarehouse(null)}
                className="btn btn-ghost"
                style={{ padding: "4px 12px" }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "15px" }}>
                <strong style={{ display: "block", marginBottom: "6px" }}>Naziv:</strong>
                <div style={{ opacity: 0.8 }}>{selectedWarehouse.naziv}</div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <strong style={{ display: "block", marginBottom: "6px" }}>Lokacija:</strong>
                <div style={{ opacity: 0.8 }}>{selectedWarehouse.lokacija}</div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <strong style={{ display: "block", marginBottom: "6px" }}>Maksimalan broj ambalaža:</strong>
                <div style={{ fontWeight: 600, fontSize: "18px" }}>
                  {selectedWarehouse.maksimalanBrojAmbalaza}
                </div>
              </div>

              <div style={{ marginTop: "20px", textAlign: "right" }}>
                <button
                  onClick={() => setSelectedWarehouse(null)}
                  className="btn btn-accent"
                >
                  Zatvori
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedPackage && (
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
          onClick={() => setSelectedPackage(null)}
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
              <h3 style={{ margin: 0 }}>
                Detalji ambalaže #{selectedPackage.id}
              </h3>
              <button
                onClick={() => setSelectedPackage(null)}
                className="btn btn-ghost"
                style={{ padding: "4px 12px" }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "15px" }}>
                <strong style={{ display: "block", marginBottom: "6px" }}>Naziv:</strong>
                <div style={{ opacity: 0.8 }}>{selectedPackage.naziv}</div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <strong style={{ display: "block", marginBottom: "6px" }}>Adresa pošiljaoca:</strong>
                <div style={{ opacity: 0.8 }}>{selectedPackage.adresaPosiljaoca}</div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <strong style={{ display: "block", marginBottom: "6px" }}>Skladište ID:</strong>
                <div style={{ fontWeight: 600 }}>{selectedPackage.skladisteId}</div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <strong style={{ display: "block", marginBottom: "6px" }}>Batch-evi prerade:</strong>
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
                <strong style={{ display: "block", marginBottom: "6px" }}>Status:</strong>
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
                <button
                  onClick={() => setSelectedPackage(null)}
                  className="btn btn-accent"
                >
                  Zatvori
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showCreateWarehouse && (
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
          onClick={() => setShowCreateWarehouse(false)}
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
              <h3 style={{ margin: 0 }}>
                ➕ Kreiraj novo skladište
              </h3>
              <button
                onClick={() => setShowCreateWarehouse(false)}
                className="btn btn-ghost"
                style={{ padding: "4px 12px" }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    fontSize: "14px",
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
                  style={{ width: "100%" }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    fontSize: "14px",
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
                  style={{ width: "100%" }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    fontSize: "14px",
                  }}
                >
                  Maksimalan broj ambalaža:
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
                  style={{ width: "100%" }}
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
                  className="btn btn-ghost"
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
                  className="btn btn-accent"
                  style={{
                    opacity:
                      !newWarehouseData.naziv.trim() ||
                        !newWarehouseData.lokacija.trim() ||
                        newWarehouseData.maksimalanBrojAmbalaza <= 0
                        ? 0.5
                        : 1,
                  }}
                >
                  Sačuvaj
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingWarehouse && (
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
          onClick={() => setEditingWarehouse(null)}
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
              <h3 style={{ margin: 0 }}>
                ✏️ Izmeni skladište #{editingWarehouse.id}
              </h3>
              <button
                onClick={() => setEditingWarehouse(null)}
                className="btn btn-ghost"
                style={{ padding: "4px 12px" }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    fontSize: "14px",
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
                  style={{ width: "100%" }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    fontSize: "14px",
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
                  style={{ width: "100%" }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    fontSize: "14px",
                  }}
                >
                  Maksimalan broj ambalaža:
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
                  style={{ width: "100%" }}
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
                  className="btn btn-ghost"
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
                  className="btn btn-accent"
                  style={{
                    opacity:
                      !editingWarehouse.naziv.trim() ||
                        !editingWarehouse.lokacija.trim() ||
                        editingWarehouse.maksimalanBrojAmbalaza <= 0
                        ? 0.5
                        : 1,
                  }}
                >
                  Sačuvaj
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showCreatePackage && (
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
            overflow: "auto",
          }}
          onClick={() => setShowCreatePackage(false)}
        >
          <div
            className="card"
            style={{
              width: "700px",
              maxWidth: "90%",
              maxHeight: "90vh",
              overflowY: "auto",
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
              <h3 style={{ margin: 0 }}>
                ➕ Kreiraj novu ambalažu
              </h3>
              <button
                onClick={() => setShowCreatePackage(false)}
                className="btn btn-ghost"
                style={{ padding: "4px 12px" }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    fontSize: "14px",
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
                  style={{ width: "100%" }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    fontSize: "14px",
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
                  style={{ width: "100%" }}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    fontSize: "14px",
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
                    fontSize: "14px",
                  }}
                >
                  <option value={0}>Izaberite skladište...</option>
                  {warehouses.map((w) => {
                    const capacity = getWarehouseCapacityInfo(w.id);

                    return (
                      <option
                        key={w.id}
                        value={w.id}
                        disabled={capacity.isFull}
                        style={{
                          color: capacity.isFull ? "#ef5350" : "inherit",
                          fontWeight: capacity.isFull ? 700 : 400,
                        }}
                      >
                        {capacity.isFull && "⚠️ PUNO | "}
                        {w.naziv} (ID: {w.id}) - {w.lokacija} |
                        {capacity.current}/{capacity.max}
                        {!capacity.isFull && ` (Slobodno: ${capacity.available})`}
                      </option>
                    );
                  })}
                </select>

                {newPackageData.skladisteId > 0 &&
                  getWarehouseAvailableCapacity(newPackageData.skladisteId) <= 0 && (
                    <div
                      style={{
                        marginTop: "8px",
                        padding: "8px",
                        backgroundColor: "rgba(244, 67, 54, 0.15)",
                        borderLeft: "4px solid #ef5350",
                        borderRadius: "4px",
                        fontSize: "13px",
                        color: "#ef5350",
                        fontWeight: 600,
                      }}
                    >
                      ⚠️ Izabrano skladište je popunjeno! Molimo izaberite drugo skladište.
                    </div>
                  )}
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: 700,
                    fontSize: "14px",
                  }}
                >
                  Izaberite batch-eve prerade:
                </label>

                {processingBatches.length === 0 ? (
                  <div
                    className="card"
                    style={{
                      padding: "20px",
                      textAlign: "center",
                      backgroundColor: "rgba(255, 152, 0, 0.15)",
                      borderLeft: "4px solid #ffa726",
                    }}
                  >
                    <span style={{ color: "#ffa726", fontSize: "14px" }}>
                      ⚠️ Nema dostupnih batch-eva prerade.
                      <br />
                      Prvo pokrenite preradu na stranici Production.
                    </span>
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
                      style={{ width: "100%" }}
                    >
                      {processingBatches.map((batch) => {
                        const isUsed = isBatchAlreadyUsed(batch.id);
                        return (
                          <option
                            key={batch.id}
                            value={batch.id}
                            style={{
                              color: isUsed ? "#ef5350" : "inherit",
                              fontWeight: isUsed ? 700 : 400,
                            }}
                          >
                            {isUsed && "⚠️ VEĆ KORIŠĆEN | "}
                            {batch.perfumeType} - {batch.bottleCount} bočica × {batch.bottleVolumeMl}ml (ID: {batch.id})
                          </option>
                        );
                      })}
                    </select>

                    {/* Upozorenje za već korišćene batch-eve */}
                    {(() => {
                      const selectedBatches = JSON.parse(newPackageData.parfemiIds || "[]");
                      const usedBatches = selectedBatches.filter((id: number) => isBatchAlreadyUsed(id));

                      return usedBatches.length > 0 && (
                        <div
                          style={{
                            marginTop: "8px",
                            padding: "8px",
                            backgroundColor: "rgba(244, 67, 54, 0.15)",
                            borderLeft: "4px solid #ef5350",
                            borderRadius: "4px",
                            fontSize: "13px",
                            color: "#ef5350",
                            fontWeight: 600,
                          }}
                        >
                          ⚠️ Upozorenje: {usedBatches.length} batch{usedBatches.length === 1 ? '' : '-eva'} već korišćen{usedBatches.length === 1 ? '' : 'o'} u drugoj ambalaži! Jedan parfem može biti samo u jednoj ambalaži.
                        </div>
                      );
                    })()}
                    <div style={{ marginTop: "8px", fontSize: "13px", color: "#42a5f5" }}>
                      Izabrano batch-eva: <strong>{JSON.parse(newPackageData.parfemiIds || "[]").length}</strong>
                    </div>
                  </>
                )}

                <div
                  className="card"
                  style={{
                    padding: "12px",
                    fontSize: "13px",
                    marginBottom: "15px",
                    backgroundColor: "rgba(33, 150, 243, 0.15)",
                    borderLeft: "4px solid #42a5f5",
                  }}
                >
                  <span style={{ color: "#42a5f5" }}>
                    💡 <strong>Status:</strong> Nova ambalaža će automatski biti kreirana sa statusom{" "}
                    <strong>SPAKOVAN</strong>. Status se menja u <strong>POSLAT</strong> kada pošaljete ambalažu na tab "Slanje".
                  </span>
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
                    className="btn btn-ghost"
                  >
                    Otkaži
                  </button>
                  <button
                    onClick={handleCreatePackage}
                    disabled={
                      !newPackageData.naziv.trim() ||
                      !newPackageData.adresaPosiljaoca.trim() ||
                      newPackageData.skladisteId <= 0 ||
                      JSON.parse(newPackageData.parfemiIds || "[]").length === 0 ||
                      getWarehouseAvailableCapacity(newPackageData.skladisteId) <= 0
                    }
                    className="btn btn-accent"
                    style={{
                      opacity:
                        !newPackageData.naziv.trim() ||
                          !newPackageData.adresaPosiljaoca.trim() ||
                          newPackageData.skladisteId <= 0 ||
                          JSON.parse(newPackageData.parfemiIds || "[]").length === 0 ||
                          getWarehouseAvailableCapacity(newPackageData.skladisteId) <= 0
                          ? 0.5
                          : 1,
                    }}
                  >
                    Sačuvaj
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

          {editingPackage && (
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
                overflow: "auto",
              }}
              onClick={() => setEditingPackage(null)}
            >
              <div
                className="card"
                style={{
                  width: "700px",
                  maxWidth: "90%",
                  maxHeight: "90vh",
                  overflowY: "auto",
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
                  <h3 style={{ margin: 0 }}>
                    ✏️ Izmeni ambalažu #{editingPackage.id}
                  </h3>
                  <button
                    onClick={() => setEditingPackage(null)}
                    className="btn btn-ghost"
                    style={{ padding: "4px 12px" }}
                  >
                    ✕
                  </button>
                </div>

                <div style={{ padding: "20px" }}>
                  <div style={{ marginBottom: "15px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontWeight: 700,
                        fontSize: "14px",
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
                      style={{ width: "100%" }}
                    />
                  </div>

                  <div style={{ marginBottom: "15px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontWeight: 700,
                        fontSize: "14px",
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
                      style={{ width: "100%" }}
                    />
                  </div>

                  <div style={{ marginBottom: "15px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontWeight: 700,
                        fontSize: "14px",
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
                        fontSize: "14px",
                      }}
                    >
                      {warehouses.map((w) => {
                        const originalPackage = packages.find(p => p.id === editingPackage.id);
                        const isCurrentWarehouse = w.id === originalPackage?.skladisteId;
                        const capacity = getWarehouseCapacityInfo(w.id);
                        const isFull = capacity.isFull && !isCurrentWarehouse;

                        return (
                          <option
                            key={w.id}
                            value={w.id}
                            disabled={isFull}
                            style={{
                              color: isFull ? "#ef5350" : isCurrentWarehouse ? "#42a5f5" : "inherit",
                              fontWeight: isFull || isCurrentWarehouse ? 700 : 400,
                            }}
                          >
                            {isFull && "⚠️ PUNO | "}
                            {isCurrentWarehouse && "📍 TRENUTNO | "}
                            {w.naziv} (ID: {w.id}) - {w.lokacija} |
                            {capacity.current}/{capacity.max}
                            {!isFull && !isCurrentWarehouse && ` (Slobodno: ${capacity.available})`}
                          </option>
                        );
                      })}
                    </select>

                    {(() => {
                      const originalPackage = packages.find(p => p.id === editingPackage.id);
                      const isChangingWarehouse = originalPackage && editingPackage.skladisteId !== originalPackage.skladisteId;
                      const newWarehouseIsFull = getWarehouseAvailableCapacity(editingPackage.skladisteId) <= 0;

                      return isChangingWarehouse && newWarehouseIsFull && (
                        <div
                          style={{
                            marginTop: "8px",
                            padding: "8px",
                            backgroundColor: "rgba(244, 67, 54, 0.15)",
                            borderLeft: "4px solid #ef5350",
                            borderRadius: "4px",
                            fontSize: "13px",
                            color: "#ef5350",
                            fontWeight: 600,
                          }}
                        >
                          ⚠️ Izabrano skladište je popunjeno! Molimo izaberite drugo skladište.
                        </div>
                      );
                    })()}
                  </div>

                  <div style={{ marginBottom: "15px" }}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "8px",
                        fontWeight: 700,
                        fontSize: "14px",
                      }}
                    >
                      Izaberite batch-eve prerade:
                    </label>

                    {processingBatches.length === 0 ? (
                      <div
                        className="card"
                        style={{
                          padding: "20px",
                          textAlign: "center",
                          backgroundColor: "rgba(255, 152, 0, 0.15)",
                          borderLeft: "4px solid #ffa726",
                        }}
                      >
                        <span style={{ color: "#ffa726", fontSize: "14px" }}>
                          ⚠️ Nema dostupnih batch-eva prerade.
                        </span>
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
                          style={{ width: "100%" }}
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
                            opacity: 0.7,
                          }}
                        >
                          💡 Drži CTRL (ili CMD) i klikni da izabereš više batch-eva
                        </div>
                        <div
                          style={{
                            marginTop: "8px",
                            fontSize: "13px",
                            color: "#42a5f5",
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
                      className="btn btn-ghost"
                    >
                      Otkaži
                    </button>
                    <button
                      onClick={handleUpdatePackage}
                      disabled={(() => {
                        const originalPackage = packages.find(p => p.id === editingPackage.id);
                        const isChangingWarehouse = originalPackage && editingPackage.skladisteId !== originalPackage.skladisteId;
                        const newWarehouseIsFull = isChangingWarehouse && getWarehouseAvailableCapacity(editingPackage.skladisteId) <= 0;

                        return (
                          !editingPackage.naziv.trim() ||
                          !editingPackage.adresaPosiljaoca.trim() ||
                          editingPackage.skladisteId <= 0 ||
                          JSON.parse(editingPackage.parfemiIds || "[]").length === 0 ||
                          newWarehouseIsFull
                        );
                      })()}
                      className="btn btn-accent"
                      style={{
                        opacity: (() => {
                          const originalPackage = packages.find(p => p.id === editingPackage.id);
                          const isChangingWarehouse = originalPackage && editingPackage.skladisteId !== originalPackage.skladisteId;
                          const newWarehouseIsFull = isChangingWarehouse && getWarehouseAvailableCapacity(editingPackage.skladisteId) <= 0;

                          return (
                            !editingPackage.naziv.trim() ||
                            !editingPackage.adresaPosiljaoca.trim() ||
                            editingPackage.skladisteId <= 0 ||
                            JSON.parse(editingPackage.parfemiIds || "[]").length === 0 ||
                            newWarehouseIsFull
                          ) ? 0.5 : 1;
                        })(),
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