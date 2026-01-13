import React from "react";
import { SalesTrendDTO } from "../../models/analytics/SalesTrendDTO";

type Props = {
  title: string;
  data: SalesTrendDTO[];
  mode: "prodato" | "zarada";
};

export const TrendChart: React.FC<Props> = ({ title, data, mode }) => {
  const w = 520;
  const h = 180;
  const pad = 30;

  if (!data || data.length === 0) {
    return (
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>
        <div style={{ opacity: 0.8 }}>Nema podataka za izabrani period.</div>
      </div>
    );
  }

  // ✅ Podrži oba formata: stari (prodato/zarada) i novi (quantity/revenue)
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

  // ✅ Fix: Ako ima samo 1 tačka, postavi x koordinatu na centar
  const pts = data.map((d: any, i) => {
    let x: number;
    if (data.length === 1) {
      x = w / 2; // Centar ako je samo 1 tačka
    } else {
      x = pad + (i * (w - 2 * pad)) / (data.length - 1);
    }

    const v = getValue(d);
    const y = h - pad - (v * (h - 2 * pad)) / max;

    return {
      x,
      y,
      label: d?.label ?? "",
      v,
    };
  });

  // ✅ Fix: Kreiraj polyline samo ako ima više od 1 tačke
  const poly = pts.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="card" style={{ padding: 12 }}>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>

      <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
        {/* Grid lines */}
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
        <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

        {/* ✅ Prikaži liniju samo ako ima više tačaka */}
        {pts.length > 1 && (
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            points={poly}
          />
        )}

        {/* Tačke i labele */}
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill="currentColor" />
            <text
              x={p.x}
              y={h - 6}
              fontSize="10"
              textAnchor="middle"
              opacity="0.8"
              fill="currentColor"
            >
              {p.label}
            </text>
            {/* Prikaži vrednost iznad tačke */}
            <text
              x={p.x}
              y={p.y - 10}
              fontSize="10"
              textAnchor="middle"
              opacity="0.9"
              fill="currentColor"
            >
              {p.v.toLocaleString("sr-RS")}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};