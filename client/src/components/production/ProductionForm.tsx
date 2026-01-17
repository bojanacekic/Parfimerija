import React from "react";

type ProductionPlant = {
  id: number;
  plantType: string;
  oilStrength: number;
  status: string;
};

type Props = {
  plants: ProductionPlant[];
  plantType: string;
  setPlantType: (v: string) => void;
  harvestType: string;
  setHarvestType: (v: string) => void;
  harvestQty: number;
  setHarvestQty: (v: number) => void;
  adjustPlantId: number | "";
  setAdjustPlantId: (v: number | "") => void;
  adjustPercent: number;
  setAdjustPercent: (v: number) => void;
  onPlant: () => void;
  onHarvest: () => void;
  onAdjustOil: () => void;
};

export const ProductionForm: React.FC<Props> = ({
  plants,
  plantType,
  setPlantType,
  harvestType,
  setHarvestType,
  harvestQty,
  setHarvestQty,
  adjustPlantId,
  setAdjustPlantId,
  adjustPercent,
  setAdjustPercent,
  onPlant,
  onHarvest,
  onAdjustOil,
}) => {
  return (
    <div className="card">
      <h3>Unesite željene podatke</h3>

      {/* Sadnja */}
      <div className="form-row">
        <input
          value={plantType}
          onChange={e => setPlantType(e.target.value)}
          placeholder="Tip biljke (npr. Lavanda)"
        />
        <button
          className="btn btn-accent"
          onClick={onPlant}
          disabled={!plantType.trim()}
        >
          Zasadi
        </button>
      </div>

      {/* Podešavanje jačine ulja */}
      <div className="form-row-3">
        <select
          value={adjustPlantId}
          onChange={e =>
            setAdjustPlantId(e.target.value ? Number(e.target.value) : "")
          }
        >
          <option value="">Izaberi biljku</option>
          {plants
            .filter(p => p.status === "PLANTED")
            .map(p => (
              <option key={p.id} value={p.id}>
                #{p.id} – {p.plantType}
              </option>
            ))}
        </select>

        <input
          type="number"
          min={0}
          max={100}
          value={adjustPercent}
          onChange={e => setAdjustPercent(Number(e.target.value))}
        />

        <button
          className="btn btn-standard"
          onClick={onAdjustOil}
          disabled={!adjustPlantId || adjustPercent < 0}
        >
          Promeni jačinu
        </button>
      </div>

      {/* Berba */}
      <div className="form-row-3">
        <input
          value={harvestType}
          onChange={e => setHarvestType(e.target.value)}
          placeholder="Tip za berbu"
        />

        <input
          type="number"
          min={1}
          value={harvestQty}
          onChange={e => setHarvestQty(Number(e.target.value))}
        />

        <button
          className="btn btn-standard"
          onClick={onHarvest}
          disabled={!harvestType.trim() || harvestQty <= 0}
        >
          Uberi
        </button>
      </div>
    </div>
  );
};
