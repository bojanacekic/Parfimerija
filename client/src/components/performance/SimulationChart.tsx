import React from "react";
import { SimulationDetailDTO } from "../../models/performance/SimulationDetailDTO";

type Props = {
  details: SimulationDetailDTO[];
};

export const SimulationChart: React.FC<Props> = ({ details }) => {
  if (details.length === 0) {
    return <div className="chart-empty">Nema podataka za grafikon.</div>;
  }

  const width = 800;
  const height = 240;
  const padding = 40;

  const maxValue = Math.max(...details.map((d) => Number(d.vreme) || 0), 1);

  const points = details.map((d, i) => {
    const x =
      padding +
      (details.length === 1
        ? 0
        : (i / (details.length - 1)) * (width - padding * 2));

    const y =
      height -
      padding -
      (Number(d.vreme) / maxValue) * (height - padding * 2);

    return { x, y, value: Number(d.vreme) };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
      {/* Grid lines */}
      <line
        x1={padding}
        y1={height - padding}
        x2={width - padding}
        y2={height - padding}
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <line
        x1={padding}
        y1={padding}
        x2={padding}
        y2={height - padding}
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />

      {/* Line */}
      {details.length > 1 && (
        <polyline
          fill="none"
          stroke="var(--win11-accent)"
          strokeWidth="3"
          points={polyline}
        />
      )}

      {/* Points */}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="5" fill="var(--win11-accent)" />
          <text
            x={p.x}
            y={p.y - 12}
            fontSize="11"
            textAnchor="middle"
            fill="var(--win11-text-primary)"
            fontWeight="600"
          >
            {p.value.toFixed(2)}
          </text>
          <text
            x={p.x}
            y={height - padding + 20}
            fontSize="10"
            textAnchor="middle"
            fill="var(--win11-text-tertiary)"
          >
            #{i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
};