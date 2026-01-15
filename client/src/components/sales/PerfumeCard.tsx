import React from "react";
import { PerfumeDTO } from "../../models/sales/PerfumeDTO";

type Props = {
  perfume: PerfumeDTO;
  onAdd: (id: number) => void;
};

export const PerfumeCard: React.FC<Props> = ({ perfume, onAdd }) => {
  return (
    <div className="card" style={{ padding: 16 }}>
      <h4>{perfume.naziv}</h4>
      <p>{perfume.tip}</p>
      <p>{perfume.netoMl} ml</p>

      <strong>{perfume.cena} RSD</strong>
      <p style={{ fontSize: 12 }}>Na stanju: {perfume.dostupno}</p>

      <button
  className="btn btn-accent"
  style={{ marginTop: 10, width: "100%" }}
  onClick={() => onAdd(perfume.id)}
  disabled={perfume.dostupno <= 0}
  title={perfume.dostupno <= 0 ? "Nema na stanju" : "Dodaj u korpu"}
>
  {perfume.dostupno <= 0 ? "Nema na stanju" : "Dodaj u korpu"}
</button>
    </div>
  );
};
