import React from "react";
import { SalesTrendDTO } from "../../models/analytics/AnalyticsDTOs";

type Props = {
  title: string;
  data: SalesTrendDTO[];
  mode: "prodato" | "zarada";
};

export const TrendChart: React.FC<Props> = ({ title, data, mode }) => {
  const w = 520;
  const h = 180;
  const pad = 18;

  const values = data.map(d => (mode === "prodato" ? d.prodato : d.zarada));
  const max = Math.max(1, ...values);

  const pts = data.map((d, i) => {
    const x = pad + (i * (w - 2 * pad)) / Math.max(1, data.length - 1);
    const v = mode === "prodato" ? d.prodato : d.zarada;
    const y = h - pad - (v * (h - 2 * pad)) / max;
    return { x, y, label: d.label, v };
  });

  const poly = pts.map(p => `${p.x},${p.y}`).join(" ");

  return (
    <div className="card" style={{ padding: 12 }}>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>

      {data.length === 0 ? (
        <div style={{ opacity: 0.8 }}>Nema podataka.</div>
      ) : (
        <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
          <polyline fill="none" stroke="currentColor" strokeWidth="2" points={poly} />
          {pts.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="3" fill="currentColor" />
              <text x={p.x} y={h - 4} fontSize="10" textAnchor="middle" opacity="0.8">
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
};
