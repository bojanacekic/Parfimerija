import React from "react";
import { SalesSummaryDTO } from "../../models/analytics/SalesSummaryDTO";

type SummaryFlexible = SalesSummaryDTO & {
  totalRevenue?: number;
  totalQuantity?: number;
  totalReceipts?: number;
  ukupnoParfema?: number;
};

type Props = {
  summary?: SummaryFlexible | null;
  top10Revenue?: number | null;
};

const formatRSD = (v?: number | null) =>
  typeof v === "number" ? v.toLocaleString("sr-RS") + " RSD" : "-";

const asNumber = (v?: number | null): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;

export const AnalyticsSummaryCards: React.FC<Props> = ({
  summary,
  top10Revenue,
}) => {
  const totalRevenue =
    asNumber(summary?.ukupnaZarada) ?? asNumber(summary?.totalRevenue);
  const totalReceipts = asNumber(summary?.totalReceipts);
  const totalQuantity =
    asNumber(summary?.ukupnoParfema) ?? asNumber(summary?.totalQuantity);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 12,
        marginBottom: 12,
      }}
    >
      <div className="analytics-card">
        <div className="analytics-card-label">Broj računa</div>
        <div className="analytics-card-value">{totalReceipts ?? "-"}</div>
      </div>

      <div className="analytics-card">
        <div className="analytics-card-label">Ukupno prodato</div>
        <div className="analytics-card-value">
          {totalQuantity ?? "-"} parfema
        </div>
      </div>

      <div className="analytics-card">
        <div className="analytics-card-label">Ukupna zarada</div>
        <div className="analytics-card-value">{formatRSD(totalRevenue)}</div>
      </div>

      <div className="analytics-card">
        <div className="analytics-card-label">Top10 prihod</div>
        <div className="analytics-card-value">{formatRSD(top10Revenue)}</div>
        <div className="analytics-card-subtitle">ukupan prihod top 10</div>
      </div>
    </div>
  );
};