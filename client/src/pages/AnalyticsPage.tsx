import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuthHook";
import { IAnalyticsAPI } from "../api/analytics/IAnalyticsAPI";

import { AnalyticsSummaryCards } from "../components/analytics/AnalyticsSummaryCards";
import { TrendChart } from "../components/analytics/TrendChart";
import { Top10Table } from "../components/analytics/Top10Table";
import { ReportsPanel } from "../components/analytics/ReportsPanel";
import { ReceiptsPanel } from "../components/analytics/ReceiptsPanel";
import { useNavigate } from "react-router-dom";
import { SalesAnalysisReportDTO } from "../models/analytics/SalesAnalysisReportDTO";
import { SalesPeriod, SalesSummaryDTO } from "../models/analytics/SalesSummaryDTO";
import { SalesTrendDTO } from "../models/analytics/SalesTrendDTO";
import { TopPerfumeDTO } from "../models/analytics/TopPerfumeDTO";
import { FiscalReceiptDTO } from "../models/analytics/FiscalReceiptDTO";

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
  const [receipts, setReceipts] = useState<FiscalReceiptDTO[]>([]);
  const [totalReceipts, setTotalReceipts] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const title = useMemo(() => {
    switch (period) {
      case "NEDELJA":
        return "Pregled prodaje - Nedelja";
      case "MESEC":
        return "Pregled prodaje - Mesec";
      case "GODINA":
        return "Pregled prodaje - Godina";
      default:
        return "Pregled prodaje - Ukupno";
    }
  }, [period]);

  const refreshAll = async () => {
    if (!token) return;
    setLoading(true);

    try {
      const [s, t, top, rev, reps, recs] = await Promise.all([
        analyticsAPI.getSummary(token, period),
        analyticsAPI.getTrend(token, period),
        analyticsAPI.getTop10(token),
        analyticsAPI.getTop10Revenue(token),
        analyticsAPI.getReports(token),
        analyticsAPI.getReceipts(token),
      ]);

      setSummary(s);
      setTrend(t);
      setTop10(top);
      setTop10Revenue(typeof rev?.ukupno === "number" ? rev.ukupno : null);
      setReports(reps);
      setReceipts(recs);
      setTotalReceipts(recs.length);
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Nepoznata greška";
      alert(`Greška: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const createReport = async () => {
    if (!token || !summary) return;
    setCreating(true);

    try {
      await analyticsAPI.createReport(token, {
        nazivIzvestaja: `Izveštaj prodaje - ${period}`,
        opis: `Izveštaj analize prodaje za period ${period}`,
        period,
        ukupnaProdaja: summary.ukupnaProdaja,
        ukupnaZarada: summary.ukupnaZarada,
      });

      alert("Izveštaj uspešno kreiran!");
      await refreshAll();
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Nepoznata greška";
      alert(message);
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    refreshAll();
  }, [token, period]);

  const exportReportPdf = async (id: number) => {
    if (!token) return;

    try {
      const blob = await analyticsAPI.exportReportPdf(token, id);
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `izvestaj-${id}.pdf`;
      a.click();

      URL.revokeObjectURL(url);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Greška pri preuzimanju";
      alert(message);
    }
  };

  const exportReceiptPdf = async (id: number) => {
    if (!token) return;

    try {
      console.log(`Exportujem račun ID: ${id}`);
      const blob = await analyticsAPI.exportReceiptPdf(token, id);
      console.log(`Primljen blob veličine: ${blob.size} bytes`);
      
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `racun-${id}.pdf`;
      a.click();

      URL.revokeObjectURL(url);
      console.log(`PDF uspešno preuzet: racun-${id}.pdf`);
    } catch (e) {
      if(e instanceof Error){
      console.error("Greška pri exportu PDF-a:", e);
      const message =  e.message || "Greška pri preuzimanju računa";
      alert(`Greška: ${message}`);
      }
    }
  };

  return (
    <div style={{ padding: 30 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h1>Analiza prodaje</h1>
          <div style={{ opacity: 0.8 }}>{title}</div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            className="btn btn-accent"
            onClick={createReport}
            disabled={creating || loading}
          >
            Kreiraj izveštaj
          </button>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as SalesPeriod)}
          >
            <option value="NEDELJA">NEDELJA</option>
            <option value="MESEC">MESEC</option>
            <option value="GODINA">GODINA</option>
            <option value="UKUPNO">UKUPNO</option>
          </select>

          <button className="btn btn-ghost" onClick={() => navigate("/dashboard")}>
            ← Nazad
          </button>
        </div>
      </div>

      <AnalyticsSummaryCards 
        summary={summary ? {
          period: summary.period,
          ukupnaProdaja: summary.ukupnaProdaja,
          ukupnaZarada: summary.ukupnaZarada,
          ukupnoParfema: summary.ukupnoParfema,
          najjaciDan: summary.najjaciDan,
          totalReceipts: totalReceipts
        } : null} 
        top10Revenue={top10Revenue} 
      />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <TrendChart title="Broj prodatih parfema" data={trend} mode="prodato" />
        <TrendChart title="Zarada (RSD)" data={trend} mode="zarada" />
      </div>

      <div style={{ marginTop: 12 }}>
        <Top10Table title="Top10 prihod" data={top10} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
        <ReportsPanel reports={reports} onExportPdf={exportReportPdf} />
        <ReceiptsPanel receipts={receipts} onExportPdf={exportReceiptPdf} />
      </div>
    </div>
  );
};