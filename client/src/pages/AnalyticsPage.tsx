import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuthHook";
import { IAnalyticsAPI } from "../api/analytics/IAnalyticsAPI";

import { AnalyticsSummaryCards } from "../components/analytics/AnalyticsSummaryCards";
import { TrendChart } from "../components/analytics/TrendChart";
import { Top10Table } from "../components/analytics/Top10Table";
import { ReportsPanel } from "../components/analytics/ReportsPanel";
import { useNavigate } from "react-router-dom";
import { SalesAnalysisReportDTO } from "../models/analytics/SalesAnalysisReportDTO";
import { SalesPeriod, SalesSummaryDTO } from "../models/analytics/SalesSummaryDTO";
import { SalesTrendDTO } from "../models/analytics/SalesTrendDTO";
import { TopPerfumeDTO } from "../models/analytics/TopPerfumeDTO";

type Props = {
  analyticsAPI: IAnalyticsAPI;
};

export const AnalyticsPage: React.FC<Props> = ({ analyticsAPI }) => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [period, setPeriod] = useState<SalesPeriod>("NEDELJA");
  const [summary, setSummary] = useState<SalesSummaryDTO | null>(null);
  const [trend, setTrend] = useState<SalesTrendDTO[]>([]);
  const [top10, setTop10] = useState<TopPerfumeDTO[]>([]);
  const [top10Revenue, setTop10Revenue] = useState<number | null>(null);
  const [reports, setReports] = useState<SalesAnalysisReportDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const title = useMemo(() => {
    const label =
      period === "NEDELJA"
        ? "Nedelja"
        : period === "MESEC"
          ? "Mesec"
          : period === "GODINA"
            ? "Godina"
            : "Ukupno";
    return `Pregled prodaje - ${label}`;
  }, [period]);

  const refreshAll = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [s, t, top, rev, reps] = await Promise.all([
        analyticsAPI.getSummary(token, period),
        analyticsAPI.getTrend(token, period),
        analyticsAPI.getTop10(token),
        analyticsAPI.getTop10Revenue(token),
        analyticsAPI.getReports(token),
      ]);

      // SUMMARY: backend vraća totalReceipts/totalQuantity/totalRevenue
      const mappedSummary: any = s
        ? {
          period: (s as any).period,
          totalReceipts: (s as any).totalReceipts,
          totalQuantity: (s as any).totalQuantity,
          totalRevenue: (s as any).totalRevenue,
        }
        : null;

      const mappedTrend: any[] = Array.isArray(t)
        ? t.map((x: any) => ({
          label: x.label,
          prodato: Number(x.quantity) || 0,
          zarada: Number(x.revenue) || 0,
        }))
        : [];

      const mappedTop10: any[] = Array.isArray(top)
        ? top.map((x: any) => ({
          naziv: x.perfumeName,
          kolicina: Number(x.totalQuantity) || 0,
          zarada: Number(x.totalRevenue) || 0,
        }))
        : [];

      setSummary(mappedSummary);
      setTrend(mappedTrend as any);
      setTop10(mappedTop10 as any);

      setTop10Revenue(Number((rev as any)?.revenue) || null);

      setReports(reps);
    } catch (error: any) {
      console.error("Greška pri učitavanju podataka:", error);
      alert(`Greška: ${error?.response?.data?.message || error?.message || "Nepoznata greška"}`);
    } finally {
      setLoading(false);
    }
  };

  // ✅ NOVO: Kreiranje izveštaja
  const createReport = async () => {
    if (!token) return;
    setCreating(true);
    try {
      const periodLabel = period === "NEDELJA" ? "Nedelja" : period === "MESEC" ? "Mesec" : period === "GODINA" ? "Godina" : "Ukupno";
      
      const newReport = {
        nazivIzvestaja: `Izveštaj prodaje - ${periodLabel}`,
        opis: `Izveštaj analize prodaje za period ${periodLabel}, kreiran ${new Date().toLocaleString("sr-RS")}`,
        period: period,
        ukupnaProdaja: summary?.ukupnaProdaja || 0,
        ukupnaZarada: summary?.ukupnaZarada || 0,
      };

      await analyticsAPI.createReport(token, newReport);
      alert("Izveštaj uspešno kreiran!");
      await refreshAll(); // Osveži podatke nakon kreiranja
    } catch (error: any) {
      console.error("Greška pri kreiranju izveštaja:", error);
      alert(`Greška: ${error?.response?.data?.message || error?.message || "Nepoznata greška"}`);
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    refreshAll();
  }, [token, period]);

  const exportPdf = async (id: number) => {
    if (!token) return;

    try {
      const blob = await analyticsAPI.exportReportPdf(token, id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `report-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e: any) {
      alert(e?.response?.data?.message ?? "Greška pri izvozu PDF-a");
    }
  };

  return (
    <div style={{ padding: 30 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          marginBottom: 20,
        }}
      >
        <div>
          <h1 style={{ margin: 0 }}>Analiza prodaje</h1>
          <div style={{ opacity: 0.8, marginTop: 6 }}>{title}</div>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {/* ✅ NOVO: Dugme za kreiranje izveštaja */}
          <button
            className="btn btn-accent"
            onClick={createReport}
            disabled={creating || loading}
          >
            {creating ? "Kreiranje..." : "Kreiraj Izveštaj"}
          </button>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as SalesPeriod)}
            style={{ padding: "8px 10px", borderRadius: 10 }}
          >
            <option value="NEDELJA">NEDELJA</option>
            <option value="MESEC">MESEC</option>
            <option value="GODINA">GODINA</option>
            <option value="UKUPNO">UKUPNO</option>
          </select>

          <button
            className="btn btn-ghost"
            onClick={() => navigate("/dashboard")}
          >
            ← Nazad na dashboard
          </button>
        </div>
      </div>

      <AnalyticsSummaryCards summary={summary} top10Revenue={top10Revenue} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          marginTop: 12,
        }}
      >
        <TrendChart title="Broj prodatih parfema" data={trend} mode="prodato" />
        <TrendChart title="Zarada (RSD)" data={trend} mode="zarada" />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          marginTop: 12,
        }}
      >
        <div className="card" style={{ padding: 12 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>
            Analiza trenda prodaje
          </div>
          <div style={{ opacity: 0.9 }}>
            Ovdje možeš kasnije dodati zaključke iz backend-a ili opis trenda.
          </div>
        </div>

        <Top10Table title="Top10 prihod" data={top10 as any} />
      </div>

      <div style={{ marginTop: 12 }}>
        <ReportsPanel reports={reports} onExportPdf={exportPdf} />
      </div>
    </div>
  );
};
