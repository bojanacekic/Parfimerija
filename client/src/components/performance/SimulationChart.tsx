import React from "react";
import { SimulationDetailDTO } from "../../models/performance/SimulationDetailDTO";

type Props = {
  details: SimulationDetailDTO[];
};

export const SimulationChart: React.FC<Props> = ({ details }) => {
  if (details.length === 0) {
    return <p>Nema podataka za grafikon.</p>;
  }

  const width = 500;
  const height = 200;
  const padding = 20;

  const maxValue = Math.max(...details.map((d) => d.vreme));

  const points = details.map((d, i) => {
    const x =
      padding +
      (i / (details.length - 1)) * (width - padding * 2);

    const y =
      height -
      padding -
      (d.vreme / maxValue) * (height - padding * 2);

    return `${x},${y}`;
  });

  return (
    <svg width={width} height={height}>
      <polyline
        fill="none"
        stroke="#4f46e5"
        strokeWidth="2"
        points={points.join(" ")}
      />
    </svg>
  );
};
