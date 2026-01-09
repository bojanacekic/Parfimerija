import React from "react";
import { PerfumeDTO } from "../../models/sales/PerfumeDTO";
import { PerfumeCard } from "./PerfumeCard";

type Props = {
  catalog: PerfumeDTO[];
  onAdd: (id: number) => void;
};

export const CatalogPanel: React.FC<Props> = ({ catalog, onAdd }) => {
  return (
    <div style={{ flex: 2 }} className="card">
      <h3>Katalog parfema</h3>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 }}>
        {catalog.map(p => (
          <PerfumeCard key={p.id} perfume={p} onAdd={onAdd} />
        ))}
      </div>
    </div>
  );
};
