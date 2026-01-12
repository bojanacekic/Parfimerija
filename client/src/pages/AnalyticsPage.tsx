import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuthHook";
import { IAnalyticsAPI } from "../api/analytics/IAnalyticsAPI";
import {
  SalesAnalysisReportDTO,
  SalesTrendDTO,
  TopPerfumeDTO,
  SalesSummaryDTO,
  SalesPeriod,
} from "../models/analytics/AnalyticsDTOs";
import { AnalyticsSummaryCards } from "../components/analytics/AnalyticsSummaryCards";
import { TrendChart } from "../components/analytics/TrendChart";
import { Top10Table } from "../components/analytics/Top10Table";
import { ReportsPanel } from "../components/analytics/ReportsPanel";
import { useNavigate } from "react-router-dom";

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
      const [s, tRaw, top, rev, reps] = await Promise.all([
        analyticsAPI.getSummary(token, period),
        analyticsAPI.getTrend(token),
        analyticsAPI.getTop10(token),
        analyticsAPI.getTop10Revenue(token),
        analyticsAPI.getReports(token),
      ]);

      // ✅ Normalizacija trend-a:
      // backend često vraća { label, quantity, revenue }
      // a UI očekuje { label, prodato, zarada }
      const normalizedTrend: SalesTrendDTO[] = (Array.isArray(tRaw) ? tRaw : []).map(
        (x: any) => ({
          label: x?.label ?? "",
          prodato: Number.isFinite(x?.prodato)
            ? Number(x.prodato)
            : Number.isFinite(x?.quantity)
            ? Number(x.quantity)
            : 0,
          zarada: Number.isFinite(x?.zarada)
            ? Number(x.zarada)
            : Number.isFinite(x?.revenue)
            ? Number(x.revenue)
            : 0,
        })
      );

      // ✅ Top10 revenue:
      // backend često vraća { revenue: number } umjesto { ukupno: number }
      const revenueValue =
        (rev as any)?.ukupno ??
        (rev as any)?.revenue ??
        (typeof rev === "number" ? rev : null);

      setSummary(s);
      setTrend(normalizedTrend);
      setTop10(top);
      setTop10Revenue(revenueValue ?? null);
      setReports(reps);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      {/* HEADER */}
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
          <button
            className="btn btn-ghost"
            onClick={() => navigate("/dashboard")}
          >
            ← Nazad na dashboard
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
            onClick={refreshAll}
            disabled={loading}
          >
            {loading ? "Učitavanje..." : "Osveži"}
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

        <Top10Table
          title="Top10 prihod"
          data={top10.map((x: any) => ({
            naziv: x?.naziv ?? x?.perfumeName ?? x?.name ?? "—",
            kolicina: Number.isFinite(x?.kolicina) ? x.kolicina : Number.isFinite(x?.quantity) ? x.quantity : 0,
            zarada: Number.isFinite(x?.zarada) ? x.zarada : Number.isFinite(x?.revenue) ? x.revenue : 0,
          }))}
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <ReportsPanel reports={reports} onExportPdf={exportPdf} />
      </div>
    </div>
  );
};
