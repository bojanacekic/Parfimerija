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

  if (!data || data.length === 0) {
    return (
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>
        <div style={{ opacity: 0.8 }}>Nema podataka.</div>
      </div>
    );
  }

  // ✅ podrži oba formata:
  // - stari: prodato/zarada
  // - novi (iz backend-a): quantity/revenue
  const getValue = (d: any) => {
    if (mode === "prodato") {
      const v = d?.prodato ?? d?.quantity;
      return Number.isFinite(v) ? Number(v) : 0;
    } else {
      const v = d?.zarada ?? d?.revenue;
      return Number.isFinite(v) ? Number(v) : 0;
    }
  };

  const values = data.map(getValue);
  const max = Math.max(1, ...values);

  const pts = data.map((d: any, i) => {
    const x = pad + (i * (w - 2 * pad)) / Math.max(1, data.length - 1);
    const v = getValue(d);
    const y = h - pad - (v * (h - 2 * pad)) / max;

    return {
      x,
      y,
      label: d?.label ?? "",
      v,
    };
  });

  const poly = pts.map((p) => `${p.x},${p.y}`).join(" ");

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
