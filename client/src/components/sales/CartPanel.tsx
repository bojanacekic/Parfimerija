import React, { useState } from "react";
import { CartItemDTO } from "../../models/sales/CartItemDTO";
import { PerfumeDTO } from "../../models/sales/PerfumeDTO";

type Props = {
  cart: CartItemDTO[];
  catalog: PerfumeDTO[];
  totalPrice: number;
  onRemove: (id: number) => void;
  onUpdateQuantity: (id: number, kolicina: number) => void;
  onCheckout: (tipProdaje: "MALOPRODAJA" | "VELEPRODAJA", nacinPlacanja: "GOTOVINA" | "UPLATA" | "KARTICA") => void;
};

export const CartPanel: React.FC<Props> = ({
  cart,
  catalog,
  totalPrice,
  onRemove,
  onUpdateQuantity,
  onCheckout,
}) => {
  const [tipProdaje, setTipProdaje] = useState<"MALOPRODAJA" | "VELEPRODAJA">("MALOPRODAJA");
  const [nacinPlacanja, setNacinPlacanja] = useState<"GOTOVINA" | "UPLATA" | "KARTICA">("GOTOVINA");

  const getName = (id: number) =>
    catalog.find(p => p.id === id)?.naziv ?? "Nepoznat";

  const getPrice = (id: number) =>
    catalog.find(p => p.id === id)?.cena ?? 0;

  return (
    <div style={{ flex: 1 }} className="card">
      <h3>Korpa ({cart.length})</h3>

      {cart.length === 0 && <p>Korpa je prazna</p>}

      {cart.map(item => {
        const price = getPrice(item.parfemId);
        const subtotal = price * item.kolicina;

        return (
          <div 
            key={item.parfemId} 
            className="card"
            style={{ 
              marginTop: 10, 
              padding: 12,
              backgroundColor: "rgba(255, 255, 255, 0.03)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
              <div style={{ flex: 1 }}>
                <strong>{getName(item.parfemId)}</strong>
                <p style={{ fontSize: 13, margin: "4px 0" }}>
                  {price} RSD × {item.kolicina} = <strong>{subtotal} RSD</strong>
                </p>
              </div>

              <button
                className="btn btn-ghost"
                style={{ padding: "6px 12px", fontSize: 12 }}
                onClick={() => onRemove(item.parfemId)}
              >
                ✕
              </button>
            </div>

            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <button
                className="btn btn-standard"
                style={{ padding: "4px 12px", fontSize: 12 }}
                onClick={() => onUpdateQuantity(item.parfemId, item.kolicina - 1)}
              >
                −
              </button>
              
              <input
                type="number"
                min="1"
                value={item.kolicina}
                onChange={(e) => onUpdateQuantity(item.parfemId, parseInt(e.target.value) || 1)}
                style={{ 
                  width: 60, 
                  textAlign: "center",
                  padding: "4px"
                }}
              />
              
              <button
                className="btn btn-standard"
                style={{ padding: "4px 12px", fontSize: 12 }}
                onClick={() => onUpdateQuantity(item.parfemId, item.kolicina + 1)}
              >
                +
              </button>
            </div>
          </div>
        );
      })}

      {cart.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <hr style={{ marginBottom: 10, opacity: 0.2 }} />

          {/* Tip prodaje */}
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: "block", marginBottom: 6, fontSize: 14, fontWeight: 600 }}>
              Tip prodaje:
            </label>
            <select 
              value={tipProdaje} 
              onChange={(e) =>
  setTipProdaje(e.target.value as "MALOPRODAJA" | "VELEPRODAJA")
}
              style={{ width: "100%" }}
            >
              <option value="MALOPRODAJA">Maloprodaja</option>
              <option value="VELEPRODAJA">Veleprodaja</option>
            </select>
          </div>

          {/* Način plaćanja */}
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: "block", marginBottom: 6, fontSize: 14, fontWeight: 600 }}>
              Način plaćanja:
            </label>
            <select 
              value={nacinPlacanja} 
              onChange={(e) =>
                setNacinPlacanja(e.target.value as "GOTOVINA" | "UPLATA" | "KARTICA")
              }
              style={{ width: "100%" }}
            >
              <option value="GOTOVINA">Gotovina</option>
              <option value="UPLATA">Uplata na račun</option>
              <option value="KARTICA">Kartica</option>
            </select>
          </div>

          <hr style={{ marginBottom: 10, opacity: 0.2 }} />

          <h4>Ukupno:</h4>
          <p style={{ fontSize: 18, fontWeight: "bold" }}>
            {totalPrice} RSD
          </p>

          <button
            className="btn btn-accent"
            style={{ marginTop: 10, width: "100%" }}
            onClick={() => onCheckout(tipProdaje, nacinPlacanja)}
          >
            Checkout
          </button>
        </div>
      )}
    </div>
  );
};
