import React from "react";
import { TopPerfumeDTO } from "../../models/analytics/AnalyticsDTOs";

type Props = {
  items: TopPerfumeDTO[];
};

const rsd = (v: number) => v.toLocaleString("sr-RS") + " RSD";

export const Top10Table: React.FC<Props> = ({ items }) => {
  return (
    <div className="card" style={{ padding: 12 }}>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>Najprodavaniji parfemi (Top 10)</div>

      {items.length === 0 ? (
        <div style={{ opacity: 0.8 }}>Nema podataka.</div>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ opacity: 0.85, textAlign: "left" }}>
              <th style={{ padding: "6px 4px" }}>#</th>
              <th style={{ padding: "6px 4px" }}>Naziv</th>
              <th style={{ padding: "6px 4px" }}>Prodaja</th>
              <th style={{ padding: "6px 4px" }}>Prihod</th>
            </tr>
          </thead>
          <tbody>
            {items.slice(0, 10).map((p, idx) => (
              <tr key={idx} style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                <td style={{ padding: "8px 4px" }}>{idx + 1}</td>
                <td style={{ padding: "8px 4px", fontWeight: 600 }}>{p.naziv}</td>
                <td style={{ padding: "8px 4px" }}>{p.prodaja}</td>
                <td style={{ padding: "8px 4px" }}>{rsd(p.prihod)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};
