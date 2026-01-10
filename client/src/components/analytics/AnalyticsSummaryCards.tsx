import React from "react";
import { SalesSummaryDTO } from "../../models/analytics/AnalyticsDTOs";

type Props = {
  summary?: SalesSummaryDTO | null;
  top10Revenue?: number | null;
};

const formatRSD = (v?: number | null) =>
  typeof v === "number" ? v.toLocaleString("sr-RS") + " RSD" : "-";

export const AnalyticsSummaryCards: React.FC<Props> = ({ summary, top10Revenue }) => {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontSize: 12, opacity: 0.8 }}>Ukupna prodaja</div>
        <div style={{ fontSize: 22, fontWeight: 700 }}>{formatRSD(summary?.ukupnaProdaja)}</div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontSize: 12, opacity: 0.8 }}>Ukupno prodato</div>
        <div style={{ fontSize: 22, fontWeight: 700 }}>
          {summary?.ukupnoParfema ?? "-"} parfema
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontSize: 12, opacity: 0.8 }}>Ukupna zarada</div>
        <div style={{ fontSize: 22, fontWeight: 700 }}>{formatRSD(summary?.ukupnaZarada)}</div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontSize: 12, opacity: 0.8 }}>Top10 prihod</div>
        <div style={{ fontSize: 22, fontWeight: 700 }}>{formatRSD(top10Revenue)}</div>
        <div style={{ fontSize: 12, opacity: 0.7 }}>ukupan prihod top 10</div>
      </div>
    </div>
  );
};
