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
    asNumber(summary?.ukupnaZarada) ??
    asNumber(summary?.totalRevenue);

  const totalSalesCount =
    asNumber(summary?.totalReceipts);

  const totalQuantity =
    asNumber(summary?.ukupnoParfema) ??
    asNumber(summary?.totalQuantity);

  const ukupnaProdajaRsd =
    asNumber(summary?.ukupnaProdaja);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 12,
      }}
    >
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontSize: 12, opacity: 0.8 }}>Ukupna prodaja</div>

        <div style={{ fontSize: 22, fontWeight: 700 }}>
          {ukupnaProdajaRsd !== null
            ? formatRSD(ukupnaProdajaRsd)
            : totalSalesCount !== null
            ? `${totalSalesCount} računa`
            : "-"}
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontSize: 12, opacity: 0.8 }}>Ukupno prodato</div>
        <div style={{ fontSize: 22, fontWeight: 700 }}>
          {totalQuantity ?? "-"} parfema
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontSize: 12, opacity: 0.8 }}>Ukupna zarada</div>
        <div style={{ fontSize: 22, fontWeight: 700 }}>
          {formatRSD(totalRevenue)}
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontSize: 12, opacity: 0.8 }}>Top10 prihod</div>
        <div style={{ fontSize: 22, fontWeight: 700 }}>
          {formatRSD(top10Revenue)}
        </div>
        <div style={{ fontSize: 12, opacity: 0.7 }}>
          ukupan prihod top 10
        </div>
      </div>
    </div>
  );
};
