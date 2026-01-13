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
    let list = reports.filter(r => {
      if (!qq) return true;
      return (
        r.nazivIzvestaja.toLowerCase().includes(qq) ||
        r.opis.toLowerCase().includes(qq) ||
        r.period.toLowerCase().includes(qq) ||
        String(r.id).includes(qq)
      );
    });

    list = [...list].sort((a, b) => {
      if (sort === "createdAtDesc") return b.createdAt.localeCompare(a.createdAt);
      if (sort === "createdAtAsc") return a.createdAt.localeCompare(b.createdAt);
      if (sort === "zaradaDesc") return (b.ukupnaZarada ?? 0) - (a.ukupnaZarada ?? 0);
      return (a.ukupnaZarada ?? 0) - (b.ukupnaZarada ?? 0);
    });

    return list;
  }, [reports, q, sort]);

  return (
    <div className="card" style={{ padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
        <div style={{ fontWeight: 700 }}>Izveštaji ({reports.length})</div>

        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Pretraga (naziv/opis/period/id)..."
            style={{ padding: "8px 10px", borderRadius: 10, minWidth: 260 }}
          />
          <select
            value={sort}
            onChange={e => setSort(e.target.value as SortKey)}
            style={{ padding: "8px 10px", borderRadius: 10 }}
          >
            <option value="createdAtDesc">Najnovije</option>
            <option value="createdAtAsc">Najstarije</option>
            <option value="zaradaDesc">Zarada ↓</option>
            <option value="zaradaAsc">Zarada ↑</option>
          </select>
        </div>
      </div>

      <div style={{ marginTop: 10 }}>
        {filtered.length === 0 ? (
          <div style={{ opacity: 0.8 }}>Nema rezultata.</div>
        ) : (
          filtered.map(r => (
            <div
              key={r.id}
              style={{
                marginTop: 10,
                paddingTop: 10,
                borderTop: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{r.nazivIzvestaja}</div>
                  <div style={{ opacity: 0.8, fontSize: 12 }}>
                    #{r.id} • {r.period} • {new Date(r.createdAt).toLocaleString("sr-RS")}
                  </div>
                  <div style={{ marginTop: 6, opacity: 0.9 }}>{r.opis}</div>
                  <div style={{ marginTop: 6, fontSize: 12, opacity: 0.85 }}>
                    Prodaja: {r.ukupnaProdaja} • Zarada: {r.ukupnaZarada}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 140 }}>
                  <button className="btn btn-accent" onClick={() => onExportPdf(r.id)}>
                    Izvezi PDF
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
