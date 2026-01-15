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
    <div className="card" style={{ padding: 12 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 10,
          alignItems: "center",
        }}
      >
        <div style={{ fontWeight: 700 }}>Računi ({receipts.length})</div>

        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Pretraga (broj/tip/način/id)..."
            style={{ padding: "8px 10px", borderRadius: 10, minWidth: 260 }}
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            style={{ padding: "8px 10px", borderRadius: 10 }}
          >
            <option value="createdAtDesc">Najnovije</option>
            <option value="createdAtAsc">Najstarije</option>
            <option value="iznosDesc">Iznos ↓</option>
            <option value="iznosAsc">Iznos ↑</option>
          </select>
        </div>
      </div>

      <div style={{ marginTop: 10 }}>
        {filtered.length === 0 ? (
          <div style={{ opacity: 0.8 }}>Nema rezultata.</div>
        ) : (
          filtered.map((r) => (
            <div
              key={r.id}
              style={{
                marginTop: 10,
                paddingTop: 10,
                borderTop: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>
                    Račun #{r.brojRacuna}
                  </div>
                  <div style={{ opacity: 0.8, fontSize: 12 }}>
                    ID: {r.id} • {new Date(r.createdAt).toLocaleString("sr-RS")}
                  </div>
                  <div style={{ marginTop: 6, fontSize: 13, opacity: 0.9 }}>
                    {r.tipProdaje} • {r.nacinPlacanja}
                  </div>
                  <div style={{ marginTop: 6, fontSize: 12, opacity: 0.85 }}>
                    Stavki: {r.ukupnoStavki} • Količina: {r.ukupnaKolicina} •
                    Iznos: {formatRSD(r.iznosZaNaplatu)}
                  </div>
                </div>

                {onExportPdf && (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                      minWidth: 140,
                    }}
                  >
                    <button
                      className="btn btn-accent"
                      onClick={() => onExportPdf(r.id)}
                    >
                      Izvezi PDF
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};