import React from "react";

type Props = {
  perfumeType: string;
  setPerfumeType: (v: string) => void;
  bottleCount: number;
  setBottleCount: (v: number) => void;
  bottleVolumeMl: 150 | 250;
  setBottleVolumeMl: (v: 150 | 250) => void;
  error: string | null;
  disabled: boolean;
  onStart: () => void;
  onRefresh: () => void;
};

export const ProcessingForm: React.FC<Props> = ({
  perfumeType,
  setPerfumeType,
  bottleCount,
  setBottleCount,
  bottleVolumeMl,
  setBottleVolumeMl,
  error,
  disabled,
  onStart,
  onRefresh,
}) => {
  return (
    <div className="card">
      <h3>Unesite podatke za preradu</h3>

      <div className="form-row">
        <input
          value={perfumeType}
          onChange={e => setPerfumeType(e.target.value)}
          placeholder="Tip parfema (npr. Lavanda)"
          autoComplete="off"
        />
      </div>

      <div className="form-row-3">
        <input
          type="number"
          min={1}
          value={bottleCount}
          onChange={e => setBottleCount(Number(e.target.value))}
        />

        <select
          value={bottleVolumeMl}
          onChange={e =>
            setBottleVolumeMl(Number(e.target.value) as 150 | 250)
          }
        >
          <option value={150}>150 ml</option>
          <option value={250}>250 ml</option>
        </select>

        <button
          className="btn btn-accent"
          onClick={onStart}
          disabled={disabled || !perfumeType.trim() || bottleCount <= 0}
        >
          Započni
        </button>
      </div>

      {error && <div className="error-text">{error}</div>}

      <button
        className="btn btn-ghost"
        onClick={onRefresh}
        disabled={disabled}
      >
        Osveži
      </button>
    </div>
  );
};
