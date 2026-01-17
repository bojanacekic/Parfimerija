import React from "react";

type Row = {
  naziv: string;
  prodaja: number;
  prihod: number;
};

type Props = {
  title: string;
  data: Row[];
};

const rsd = (v: number) => {
  return Number.isFinite(v)
    ? v.toLocaleString("sr-RS") + " RSD"
    : "0 RSD";
};

export const Top10Table: React.FC<Props> = ({ title, data }) => {
  return (
    <div className="top10-card">
      <div className="top10-header">
        <div className="top10-title">{title}</div>
        <div className="top10-count">{data?.length || 0} stavki</div>
      </div>

      {!data || data.length === 0 ? (
        <div className="top10-empty">Nema podataka.</div>
      ) : (
        <div className="top10-grid">
          {data.map((x, i) => (
            <div key={i} className="top10-item">
              <div className="top10-rank">#{i + 1}</div>
              <div className="top10-info">
                <div className="top10-name">{x.naziv}</div>
                <div className="top10-stats">
                  <span className="top10-quantity">{x.prodaja} kom</span>
                  <span className="top10-separator">•</span>
                  <span className="top10-revenue">{rsd(x.prihod)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};