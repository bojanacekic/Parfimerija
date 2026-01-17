import React, { useMemo, useState } from "react";
import { FiscalReceiptDTO } from "../../models/analytics/FiscalReceiptDTO";

type Props = {
  receipts: FiscalReceiptDTO[];
  onExportPdf?: (id: number) => void;
};

type SortKey = "createdAtDesc" | "createdAtAsc" | "iznosDesc" | "iznosAsc";

const formatRSD = (v: number) =>
  Number.isFinite(v) ? v.toLocaleString("sr-RS") + " RSD" : "0 RSD";

export const ReceiptsPanel: React.FC<Props> = ({ receipts, onExportPdf }) => {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("createdAtDesc");

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    let list = receipts.filter((r) => {
      if (!qq) return true;
      return (
        r.brojRacuna.toLowerCase().includes(qq) ||
        r.tipProdaje.toLowerCase().includes(qq) ||
        r.nacinPlacanja.toLowerCase().includes(qq) ||
        String(r.id).includes(qq)
      );
    });

    list = [...list].sort((a, b) => {
      if (sort === "createdAtDesc")
        return b.createdAt.localeCompare(a.createdAt);
      if (sort === "createdAtAsc")
        return a.createdAt.localeCompare(b.createdAt);
      if (sort === "iznosDesc")
        return (b.iznosZaNaplatu ?? 0) - (a.iznosZaNaplatu ?? 0);
      return (a.iznosZaNaplatu ?? 0) - (b.iznosZaNaplatu ?? 0);
    });

    return list;
  }, [receipts, q, sort]);

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div className="panel-title">Računi ({receipts.length})</div>

        <div className="panel-controls">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Pretraga (broj/tip/način/id)..."
            className="panel-search"
          />
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            <option value="createdAtDesc">Najnovije</option>
            <option value="createdAtAsc">Najstarije</option>
            <option value="iznosDesc">Iznos ↓</option>
            <option value="iznosAsc">Iznos ↑</option>
          </select>
        </div>
      </div>

      <div className="panel-content">
        {filtered.length === 0 ? (
          <div className="panel-empty">Nema rezultata.</div>
        ) : (
          filtered.map((r) => (
            <div key={r.id} className="receipt-item">
              <div className="receipt-info">
                <div className="receipt-number">Račun #{r.brojRacuna}</div>
                <div className="receipt-meta">
                  ID: {r.id} • {new Date(r.createdAt).toLocaleString("sr-RS")}
                </div>
                <div className="receipt-details">
                  {r.tipProdaje} • {r.nacinPlacanja}
                </div>
                <div className="receipt-summary">
                  Stavki: {r.ukupnoStavki} • Količina: {r.ukupnaKolicina} •
                  Iznos: {formatRSD(r.iznosZaNaplatu)}
                </div>
              </div>

              {onExportPdf && (
                <button className="btn btn-accent" onClick={() => onExportPdf(r.id)}>
                  Izvezi PDF
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};