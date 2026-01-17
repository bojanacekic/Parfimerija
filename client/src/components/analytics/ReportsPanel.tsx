import React, { useMemo, useState } from "react";
import { SalesAnalysisReportDTO } from "../../models/analytics/SalesAnalysisReportDTO";

type Props = {
  reports: SalesAnalysisReportDTO[];
  onExportPdf: (id: number) => void;
};

type SortKey = "createdAtDesc" | "createdAtAsc" | "zaradaDesc" | "zaradaAsc";

export const ReportsPanel: React.FC<Props> = ({ reports, onExportPdf }) => {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("createdAtDesc");

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    let list = reports.filter((r) => {
      if (!qq) return true;
      return (
        r.nazivIzvestaja.toLowerCase().includes(qq) ||
        r.opis.toLowerCase().includes(qq) ||
        r.period.toLowerCase().includes(qq) ||
        String(r.id).includes(qq)
      );
    });

    list = [...list].sort((a, b) => {
      if (sort === "createdAtDesc")
        return b.createdAt.localeCompare(a.createdAt);
      if (sort === "createdAtAsc")
        return a.createdAt.localeCompare(b.createdAt);
      if (sort === "zaradaDesc")
        return (b.ukupnaZarada ?? 0) - (a.ukupnaZarada ?? 0);
      return (a.ukupnaZarada ?? 0) - (b.ukupnaZarada ?? 0);
    });

    return list;
  }, [reports, q, sort]);

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div className="panel-title">Izveštaji ({reports.length})</div>

        <div className="panel-controls">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Pretraga (naziv/opis/period/id)..."
            className="panel-search"
          />
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            <option value="createdAtDesc">Najnovije</option>
            <option value="createdAtAsc">Najstarije</option>
            <option value="zaradaDesc">Zarada ↓</option>
            <option value="zaradaAsc">Zarada ↑</option>
          </select>
        </div>
      </div>

      <div className="panel-content">
        {filtered.length === 0 ? (
          <div className="panel-empty">Nema rezultata.</div>
        ) : (
          filtered.map((r) => (
            <div key={r.id} className="report-item">
              <div className="report-info">
                <div className="report-title">{r.nazivIzvestaja}</div>
                <div className="report-meta">
                  #{r.id} • {r.period} •{" "}
                  {new Date(r.createdAt).toLocaleString("sr-RS")}
                </div>
                <div className="report-description">{r.opis}</div>
                <div className="report-summary">
                  Prodaja: {r.ukupnaProdaja} • Zarada: {r.ukupnaZarada}
                </div>
              </div>

              <button className="btn btn-accent" onClick={() => onExportPdf(r.id)}>
                Izvezi PDF
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};