import React, { useState } from "react";
import { CartItemDTO } from "../../models/sales/CartItemDTO";
import { PerfumeDTO } from "../../models/sales/PerfumeDTO";

type Props = {
  cart: CartItemDTO[];
  catalog: PerfumeDTO[];
  totalPrice: number;
  onRemove: (id: number) => void;
  onUpdateQuantity: (id: number, kolicina: number) => void;
  onCheckout: (
    tipProdaje: "MALOPRODAJA" | "VELEPRODAJA",
    nacinPlacanja: "GOTOVINA" | "UPLATA" | "KARTICA"
  ) => void;
};

export const CartPanel: React.FC<Props> = ({
  cart,
  catalog,
  totalPrice,
  onRemove,
  onUpdateQuantity,
  onCheckout,
}) => {
  const [tipProdaje, setTipProdaje] = useState<"MALOPRODAJA" | "VELEPRODAJA">(
    "MALOPRODAJA"
  );
  const [nacinPlacanja, setNacinPlacanja] = useState<
    "GOTOVINA" | "UPLATA" | "KARTICA"
  >("GOTOVINA");

  const getName = (id: number) =>
    catalog.find((p) => p.id === id)?.naziv ?? "Nepoznat";

  const getPrice = (id: number) => catalog.find((p) => p.id === id)?.cena ?? 0;

  return (
    <div className="sales-cart-panel">
      <div className="sales-panel-header">
        <div className="sales-panel-title">Korpa</div>
        <div className="sales-panel-count">{cart.length} stavki</div>
      </div>

      <div className="cart-items">
        {cart.length === 0 ? (
          <div className="cart-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 2L7 6H3L6 18H18L21 6H17L15 2H9Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="cart-empty-text">Korpa je prazna</div>
          </div>
        ) : (
          cart.map((item) => {
            const price = getPrice(item.parfemId);
            const subtotal = price * item.kolicina;

            return (
              <div key={item.parfemId} className="cart-item">
                <div className="cart-item-header">
                  <div className="cart-item-name">{getName(item.parfemId)}</div>
                  <button
                    className="cart-item-remove"
                    onClick={() => onRemove(item.parfemId)}
                    title="Ukloni iz korpe"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M12 4L4 12M4 4L12 12"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </div>

                <div className="cart-item-price">
                  {price.toLocaleString("sr-RS")} RSD × {item.kolicina} ={" "}
                  <strong>{subtotal.toLocaleString("sr-RS")} RSD</strong>
                </div>

                <div className="cart-item-controls">
                  <button
                    className="cart-qty-btn"
                    onClick={() =>
                      onUpdateQuantity(item.parfemId, item.kolicina - 1)
                    }
                  >
                    −
                  </button>

                  <input
                    type="number"
                    min="1"
                    value={item.kolicina}
                    onChange={(e) =>
                      onUpdateQuantity(
                        item.parfemId,
                        parseInt(e.target.value) || 1
                      )
                    }
                    className="cart-qty-input"
                  />

                  <button
                    className="cart-qty-btn"
                    onClick={() =>
                      onUpdateQuantity(item.parfemId, item.kolicina + 1)
                    }
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {cart.length > 0 && (
        <div className="cart-checkout">
          <div className="cart-checkout-options">
            <div className="cart-option-group">
              <label className="cart-option-label">Tip prodaje</label>
              <select
                value={tipProdaje}
                onChange={(e) =>
                  setTipProdaje(e.target.value as "MALOPRODAJA" | "VELEPRODAJA")
                }
                className="cart-select"
              >
                <option value="MALOPRODAJA">Maloprodaja</option>
                <option value="VELEPRODAJA">Veleprodaja</option>
              </select>
            </div>

            <div className="cart-option-group">
              <label className="cart-option-label">Način plaćanja</label>
              <select
                value={nacinPlacanja}
                onChange={(e) =>
                  setNacinPlacanja(
                    e.target.value as "GOTOVINA" | "UPLATA" | "KARTICA"
                  )
                }
                className="cart-select"
              >
                <option value="GOTOVINA">Gotovina</option>
                <option value="UPLATA">Uplata na račun</option>
                <option value="KARTICA">Kartica</option>
              </select>
            </div>
          </div>

          <div className="cart-total">
            <div className="cart-total-label">Ukupno:</div>
            <div className="cart-total-value">
              {totalPrice.toLocaleString("sr-RS")} RSD
            </div>
          </div>

          <button
            className="btn btn-accent cart-checkout-btn"
            onClick={() => onCheckout(tipProdaje, nacinPlacanja)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M13 5L6 12L3 9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Potvrdi kupovinu
          </button>
        </div>
      )}
    </div>
  );
};