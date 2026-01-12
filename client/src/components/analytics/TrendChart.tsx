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

  // ⛔ AKO NEMA PODATAKA – NE CRTAMO NIŠTA
  if (!data || data.length === 0) {
    return (
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>
        <div style={{ opacity: 0.8 }}>Nema podataka.</div>
      </div>
    );
  }

  // ✅ UZIMAMO SAMO VALIDNE BROJEVE
  const values = data.map(d => {
    const v = mode === "prodato" ? d.prodato : d.zarada;
    return Number.isFinite(v) ? v : 0;
  });

  const max = Math.max(1, ...values);

  const pts = data.map((d, i) => {
    const x = pad + (i * (w - 2 * pad)) / Math.max(1, data.length - 1);

    const raw = mode === "prodato" ? d.prodato : d.zarada;
    const v = Number.isFinite(raw) ? raw : 0;

    const y = h - pad - (v * (h - 2 * pad)) / max;

    return {
      x,
      y,
      label: d.label,
      v,
    };
  });

  const poly = pts.map(p => `${p.x},${p.y}`).join(" ");

  return (
    <div className="card" style={{ padding: 12 }}>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>

      <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          points={poly}
        />
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="3" fill="currentColor" />
            <text
              x={p.x}
              y={h - 4}
              fontSize="10"
              textAnchor="middle"
              opacity="0.8"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
