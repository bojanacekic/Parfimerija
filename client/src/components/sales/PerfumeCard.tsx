import React from "react";
import { PerfumeDTO } from "../../models/sales/PerfumeDTO";

type Props = {
  perfume: PerfumeDTO;
  onAdd: (id: number) => void;
};

export const PerfumeCard: React.FC<Props> = ({ perfume, onAdd }) => {
  const isOutOfStock = perfume.dostupno <= 0;

  return (
    <div className={`perfume-card ${isOutOfStock ? "out-of-stock" : ""}`}>
      <div className="perfume-card-header">
        <div className="perfume-card-name">{perfume.naziv}</div>
        <div className="perfume-card-type">{perfume.tip}</div>
      </div>

      <div className="perfume-card-body">
        <div className="perfume-card-volume">{perfume.netoMl} ml</div>
        <div className="perfume-card-price">{perfume.cena.toLocaleString("sr-RS")} RSD</div>
      </div>

      <div className="perfume-card-footer">
        <div className={`perfume-card-stock ${isOutOfStock ? "empty" : ""}`}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="4" width="12" height="10" stroke="currentColor" strokeWidth="2" rx="1" />
            <path d="M5 4V3C5 2 5.5 1 7 1H9C10.5 1 11 2 11 3V4" stroke="currentColor" strokeWidth="2" />
          </svg>
          Na stanju: {perfume.dostupno}
        </div>

        <button
          className="btn btn-accent perfume-card-btn"
          onClick={() => onAdd(perfume.id)}
          disabled={isOutOfStock}
        >
          {isOutOfStock ? "Nema na stanju" : "Dodaj u korpu"}
        </button>
      </div>
    </div>
  );
};