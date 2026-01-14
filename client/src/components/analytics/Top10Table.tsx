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
    <div className="card" style={{ padding: 12 }}>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>

      {!data || data.length === 0 ? (
        <div style={{ opacity: 0.8 }}>Nema podataka.</div>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", opacity: 0.7 }}>
              <th>Naziv</th>
              <th>Količina</th>
              <th>Zarada</th>
            </tr>
          </thead>
          <tbody>
            {data.map((x, i) => (
              <tr key={i}>
                <td>{x.naziv}</td>
                <td>{x.prodaja}</td>
                <td>{rsd(x.prihod)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};
