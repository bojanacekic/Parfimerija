import React from "react";
import { CartItemDTO } from "../../models/sales/CartItemDTO";
import { PerfumeDTO } from "../../models/sales/PerfumeDTO";

type Props = {
  cart: CartItemDTO[];
  catalog: PerfumeDTO[];
  totalPrice: number;
  onRemove: (id: number) => void;
  onCheckout: () => void;
};

export const CartPanel: React.FC<Props> = ({
  cart,
  catalog,
  totalPrice,
  onRemove,
  onCheckout,
}) => {
  const getName = (id: number) =>
    catalog.find(p => p.id === id)?.naziv ?? "Nepoznat";

  return (
    <div style={{ flex: 1 }} className="card">
      <h3>Korpa ({cart.length})</h3>

      {cart.length === 0 && <p>Korpa je prazna</p>}

      {cart.map(item => (
        <div key={item.parfemId} style={{ marginTop: 10 }}>
          <strong>{getName(item.parfemId)}</strong>
          <p>Količina: {item.kolicina}</p>

          <button
            className="btn btn-ghost"
            onClick={() => onRemove(item.parfemId)}
          >
            Ukloni
          </button>
        </div>
      ))}

      {cart.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <hr style={{ marginBottom: 10, opacity: 0.2 }} />

          <h4>Ukupno:</h4>
          <p style={{ fontSize: 18, fontWeight: "bold" }}>
            {totalPrice} RSD
          </p>

          <button
            className="btn btn-accent"
            style={{ marginTop: 10, width: "100%" }}
            onClick={onCheckout}
          >
            Checkout
          </button>
        </div>
      )}
    </div>
  );
};
