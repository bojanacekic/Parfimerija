import React from "react";
import { SalesSummaryDTO } from "../../models/analytics/SalesSummaryDTO";

type Props = {
  summary?: SalesSummaryDTO | null;
  top10Revenue?: number | null;
};

const formatRSD = (v?: number | null) =>
  typeof v === "number" ? v.toLocaleString("sr-RS") + " RSD" : "-";

const asNumber = (v: any): number | null => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export const AnalyticsSummaryCards: React.FC<Props> = ({ summary, top10Revenue }) => {
  // podrška i za stari i za novi backend payload
  const totalRevenue =
    asNumber((summary as any)?.ukupnaZarada) ??
    asNumber((summary as any)?.totalRevenue);

  // "Ukupna prodaja" ti je smislenije da bude broj računa/prodaja (totalReceipts),
  // ali ako ti je ranije bilo u RSD, ostavljamo fallback (ukupnaProdaja).
  const totalSalesCount =
    asNumber((summary as any)?.totalReceipts);

  const totalQuantity =
    asNumber((summary as any)?.ukupnoParfema) ??
    asNumber((summary as any)?.totalQuantity);

  const ukupnaProdajaRsd =
    asNumber((summary as any)?.ukupnaProdaja);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontSize: 12, opacity: 0.8 }}>Ukupna prodaja</div>

        {/* Ako imamo stari RSD field -> prikaži RSD (kao prije),
            a ako nemamo -> prikaži broj prodaja (računa) */}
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
        <div style={{ fontSize: 22, fontWeight: 700 }}>{formatRSD(totalRevenue)}</div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ fontSize: 12, opacity: 0.8 }}>Top10 prihod</div>
        <div style={{ fontSize: 22, fontWeight: 700 }}>{formatRSD(top10Revenue)}</div>
        <div style={{ fontSize: 12, opacity: 0.7 }}>ukupan prihod top 10</div>
      </div>
    </div>
  );
};
