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
import { ViewWarehouseModal } from "../components/storage/ViewWarehouseModal";
import { CreateWarehouseModal } from "../components/storage/CreateWarehouseModal";
import { EditWarehouseModal } from "../components/storage/EditWarehouseModal";
import { ViewPackageModal } from "../components/storage/ViewPackageModal";
import { CreatePackageModal } from "../components/storage/CreatePackageModal";
import { EditPackageModal } from "../components/storage/EditPackageModal";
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

  const roleSrpski: Record<string, string> = {
    ADMIN: "ADMINISTRATOR",
    SALES_MANAGER: "MENADŽER PRODAJE",
    SELLER: "PRODAVAC",
  };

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
  const [editingWarehouse, setEditingWarehouse] = useState<WarehouseDTO | null>(null);
  const [showCreateWarehouse, setShowCreateWarehouse] = useState(false);
  const [newWarehouseData, setNewWarehouseData] = useState<CreateWarehouseDTO>({
    naziv: "",
    lokacija: "",
    maksimalanBrojAmbalaza: 100,
  });

  const [selectedPackage, setSelectedPackage] = useState<PackageDTO | null>(null);
  const [editingPackage, setEditingPackage] = useState<PackageDTO | null>(null);
  const [showCreatePackage, setShowCreatePackage] = useState(false);
  const [newPackageData, setNewPackageData] = useState<CreatePackageDTO>({
    naziv: "",
    adresaPosiljaoca: "",
    skladisteId: 0,
    parfemiId: 0,
    quantity: 1,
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

  const getUsedBatchCount = (batchId: number): number => {
    return packages.reduce((sum, pkg) => {
      try {
        const ids: number[] = JSON.parse(pkg.parfemiIds || "[]");
        return sum + ids.filter(id => id === batchId).length;
      } catch {
        return sum;
      }
    }, 0);
  };

  
  const getBatchAvailableCount = (batchId: number): number => {
    const batch = processingBatches.find(b => b.id === batchId);
    if (!batch) return 0;

    const usedInPackages = getUsedBatchCount(batchId);
    const totalUsed = batch.soldCount + usedInPackages;
    
    return Math.max(0, batch.bottleCount - totalUsed);
  };

  const isBatchFullyUsed = (batchId: number): boolean => {
    const batch = processingBatches.find(b => b.id === batchId);
    if (!batch) return true;

    const usedInPackages = getUsedBatchCount(batchId);
    const totalUsed = batch.soldCount + usedInPackages;
    
    return totalUsed >= batch.bottleCount;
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
      fetchProcessingBatches(); 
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

  
  const handleOpenCreatePackageModal = async () => {
    if (!token) return;
    
    await Promise.all([
      fetchProcessingBatches(),
      fetchPackages()
    ]);
    
    setShowCreatePackage(true);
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
        parfemiId: 0,
        quantity: 1,
        status: PackageStatus.SPAKOVAN,
      });
      fetchPackages();
      fetchProcessingBatches(); 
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
      fetchProcessingBatches(); 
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
      fetchProcessingBatches(); 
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
        `Uspešno poslato ${result.totalSent} ambalažа${result.totalSent === 1 ? 'a' : 'e/a'} (${result.serviceType})`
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
            Korisnik: <strong>{user?.username}</strong> | Uloga: <strong>{user?.role ? roleSrpski[user.role] ?? user.role : "-"}</strong>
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
                  onClick={handleOpenCreatePackageModal}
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

      <ViewWarehouseModal
        selectedWarehouse={selectedWarehouse}
        onClose={() => setSelectedWarehouse(null)}
      />

      <CreateWarehouseModal
        show={showCreateWarehouse}
        onClose={() => setShowCreateWarehouse(false)}
        newWarehouseData={newWarehouseData}
        setNewWarehouseData={setNewWarehouseData}
        onSave={handleCreateWarehouse}
      />

      <EditWarehouseModal
        editingWarehouse={editingWarehouse}
        onClose={() => setEditingWarehouse(null)}
        setEditingWarehouse={setEditingWarehouse}
        onSave={handleUpdateWarehouse}
      />

      <ViewPackageModal
        selectedPackage={selectedPackage}
        onClose={() => setSelectedPackage(null)}
        processingBatches={processingBatches}
      />

      <CreatePackageModal
        show={showCreatePackage}
        onClose={() => setShowCreatePackage(false)}
        newPackageData={newPackageData}
        setNewPackageData={setNewPackageData}
        onSave={handleCreatePackage}
        warehouses={warehouses}
        processingBatches={processingBatches}
        getWarehouseCapacityInfo={getWarehouseCapacityInfo}
        getWarehouseAvailableCapacity={getWarehouseAvailableCapacity}
        isBatchFullyUsed={isBatchFullyUsed}
        getBatchAvailableCount={getBatchAvailableCount}
      />

      <EditPackageModal
        editingPackage={editingPackage}
        onClose={() => setEditingPackage(null)}
        setEditingPackage={setEditingPackage}
        onSave={handleUpdatePackage}
        warehouses={warehouses}
        packages={packages}
        processingBatches={processingBatches}
        getWarehouseCapacityInfo={getWarehouseCapacityInfo}
        getWarehouseAvailableCapacity={getWarehouseAvailableCapacity}
      />
    </div>
  );
};