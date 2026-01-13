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

  

type TrendFlexible = SalesTrendDTO & {
  quantity?: number;
  revenue?: number;
};

type Top10Flexible = TopPerfumeDTO & {
  perfumeName?: string;
  totalQuantity?: number;
  totalRevenue?: number;
};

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

      
      const mappedSummary: SalesSummaryDTO | null = s
  ? {
      period: s.period,
      ukupnaProdaja: Number( s.ukupnaProdaja ?? 0),
      ukupnaZarada: Number( s.ukupnaZarada ?? 0),
      ukupnoParfema: Number( s.ukupnoParfema ?? 0),
      najjaciDan: s.najjaciDan,
    }
  : null;

      const mappedTrend: SalesTrendDTO[] = Array.isArray(t)
        ? (t as TrendFlexible[]).map((x) => ({
            label: x.label,
            prodato: Number(x.prodato) || 0,
            zarada: Number(x.zarada) || 0,
          }))
        : [];

      const mappedTop10: TopPerfumeDTO[] = Array.isArray(top)
      ? (top as Top10Flexible[]).map((x) => ({
          naziv: x.perfumeName ?? "",
          prodaja: Number(x.prodaja) || 0,
          prihod: Number(x.prihod) || 0,
        }))
      : [];

      setSummary(mappedSummary);
      setTrend(mappedTrend);
      setTop10(mappedTop10);

      setTop10Revenue(
        typeof rev?.ukupno === "number" ? rev.ukupno : null
      );

      setReports(reps);
    } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Nepoznata greška";

        alert(`Greška: ${message}`);

    } finally {
      setLoading(false);
    }
  };

  // Kreiranje izveštaja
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
      await refreshAll(); 
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Nepoznata greška";

      alert(`Greška: ${message}`);
    }finally {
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
    } catch (e) {
        const message =
          e instanceof Error
            ? e.message
            : "Greška pri izvozu PDF-a";

        alert(message);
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
          {/*Dugme za kreiranje izveštaja */}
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

        <Top10Table title="Top10 prihod" data={top10} />
      </div>

      <div style={{ marginTop: 12 }}>
        <ReportsPanel reports={reports} onExportPdf={exportPdf} />
      </div>
    </div>
  );
};
