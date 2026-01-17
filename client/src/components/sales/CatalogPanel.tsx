import React from "react";
import { PerfumeDTO } from "../../models/sales/PerfumeDTO";
import { PerfumeCard } from "./PerfumeCard";

type Props = {
  catalog: PerfumeDTO[];
  onAdd: (id: number) => void;
};

export const CatalogPanel: React.FC<Props> = ({ catalog, onAdd }) => {
  return (
    <div className="sales-catalog-panel">
      <div className="sales-panel-header">
        <div className="sales-panel-title">Katalog parfema</div>
        <div className="sales-panel-count">{catalog.length} proizvoda</div>
      </div>

      <div className="sales-catalog-grid">
        {catalog.length === 0 ? (
          <div className="sales-catalog-empty">Nema dostupnih proizvoda</div>
        ) : (
          catalog.map((p) => <PerfumeCard key={p.id} perfume={p} onAdd={onAdd} />)
        )}
      </div>
    </div>
  );
};