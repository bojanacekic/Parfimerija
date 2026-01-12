import { Route, Routes } from "react-router-dom";
import { AuthPage } from "./pages/AuthPage";
import { OAuthCallbackPage } from "./pages/OAuthCallbackPage";
import { DashboardPage } from "./pages/DashboardPage";
import { AuditLogsPage } from "./pages/AuditLogsPage";
import { IAuthAPI } from "./api/auth/IAuthAPI";
import { AuthAPI } from "./api/auth/AuthAPI";
import { AuditAPI } from "./api/audit/AuditAPI";
import { IAuditAPI } from "./api/audit/IAuditAPI";
import { ProtectedRoute } from "./components/protected_route/ProtectedRoute";
import { ProductionPage } from "./pages/ProductionPage";
import { ProductionAPI } from "./api/production/ProductionAPI";
import { IProductionAPI } from "./api/production/IProductionAPI";
import { IProcessingAPI } from "./api/processing/IProcessingAPI";
import { ProcessingAPI } from "./api/processing/ProcessingAPI";
import { ProcessingPage } from "./pages/ProcessingPage";
import { IStorageAPI } from "./api/storage/IStorageAPI";
import { StorageAPI } from "./api/storage/StorageAPI";
import { StoragePage } from "./pages/StoragePage";
import { SalesPage } from "./pages/SalesPage";
import { ISalesAPI } from "./api/sales/ISalesAPI";
import { SalesAPI } from "./api/sales/SalesAPI";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { IAnalyticsAPI } from "./api/analytics/IAnalyticsAPI";
import { AnalyticsAPI } from "./api/analytics/AnalyticsAPI";
import { IPerformanceAPI } from "./api/performance/IPerformanceAPI";
import { PerformanceAPI } from "./api/performance/PerformanceAPI";
import { PerformancePage } from "./pages/PerformancePage";
import { PerformanceReportPage } from "./pages/PerformanceReportPage";

const auth_api: IAuthAPI = new AuthAPI();
const audit_api: IAuditAPI = new AuditAPI();
const production_api: IProductionAPI = new ProductionAPI();
const processing_api: IProcessingAPI = new ProcessingAPI();
const storage_api: IStorageAPI = new StorageAPI();
const sales_api: ISalesAPI = new SalesAPI();
const analytics_api: IAnalyticsAPI = new AnalyticsAPI();
const performance_api: IPerformanceAPI = new PerformanceAPI();


function App() {
  return (
    <Routes>
      <Route path="/" element={<AuthPage authAPI={auth_api} />} />
      <Route path="/oauth/callback" element={<OAuthCallbackPage />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute requiredRole="admin,sales_manager,seller">
            <DashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/audit-logs"
        element={
          <ProtectedRoute requiredRole="admin">
            <AuditLogsPage auditAPI={audit_api} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/analytics"
        element={
          <ProtectedRoute requiredRole="admin">
            <AnalyticsPage analyticsAPI={analytics_api} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/production"
        element={
          <ProtectedRoute requiredRole="admin,seller,sales_manager">
            <ProductionPage productionAPI={production_api} auditAPI={audit_api} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/processing"
        element={
          <ProtectedRoute requiredRole="admin,seller,sales_manager">
            <ProcessingPage
              processingAPI={processing_api}
              auditAPI={audit_api}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/storage"
        element={
          <ProtectedRoute requiredRole="admin,seller,sales_manager">
            <StoragePage
              storageAPI={storage_api}
              processing_api={processing_api}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/sales"
        element={
          <ProtectedRoute requiredRole="seller,sales_manager">
            <SalesPage salesAPI={sales_api} auditAPI={audit_api} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/performance"
        element={
          <ProtectedRoute requiredRole="admin">
            <PerformancePage performanceAPI={performance_api} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/performance/:id"
        element={
          <ProtectedRoute requiredRole="admin">
            <PerformanceReportPage performanceAPI={performance_api} />
          </ProtectedRoute>
        }
      />


    </Routes>


  );
}

export default App;