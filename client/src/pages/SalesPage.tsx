import React, { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuthHook";
import { ISalesAPI } from "../api/sales/ISalesAPI";
import { PerfumeDTO } from "../models/sales/PerfumeDTO";
import { CartItemDTO } from "../models/sales/CartItemDTO";
import { CatalogPanel } from "../components/sales/CatalogPanel";
import { CartPanel } from "../components/sales/CartPanel";
import { useNavigate } from "react-router-dom";

type Props = {
  salesAPI: ISalesAPI;
  auditAPI: any;
};

export const SalesPage: React.FC<Props> = ({ salesAPI }) => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [catalog, setCatalog] = useState<PerfumeDTO[]>([]);
  const [cart, setCart] = useState<CartItemDTO[]>([]);

useEffect(() => {
  if (!token) return;
  salesAPI.getCatalog(token).then(setCatalog);
}, [token]);

  const addToCart = (parfemId: number) => {
    setCart(prev => {
      const found = prev.find(i => i.parfemId === parfemId);
      if (found) {
        return prev.map(i =>
          i.parfemId === parfemId
            ? { ...i, kolicina: i.kolicina + 1 }
            : i
        );
      }
      return [...prev, { parfemId, kolicina: 1 }];
    });
  };

  const removeFromCart = (parfemId: number) => {
    setCart(prev => prev.filter(i => i.parfemId !== parfemId));
  };

  const totalPrice = cart.reduce((sum, item) => {
    const perfume = catalog.find(p => p.id === item.parfemId);
    if (!perfume) return sum;
    return sum + perfume.cena * item.kolicina;
  }, 0);

  const handleCheckout = async () => {
    if (!token) return;

    const payload = {
      items: cart,
      tipProdaje: "MALOPRODAJA",
      nacinPlacanja: "GOTOVINA",
    };

    try {
      const result = await salesAPI.checkout(token, payload as any);
      console.log("Checkout OK:", result);
      setCart([]); // isprazni korpu nakon uspjeha
      alert("Kupovina uspešna!");
    } catch (e: any) {
      console.error("Checkout error:", e);
      alert(e?.response?.data?.message ?? "Greška pri checkout-u");
    }
  };

  return (
    <div style={{ padding: 30 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h1>Prodaja</h1>

        <button
          className="btn btn-ghost"
          onClick={() => navigate("/dashboard")}
        >
          Nazad
        </button>
      </div>

      <div style={{ display: "flex", gap: 20, marginTop: 20 }}>
        <CatalogPanel catalog={catalog} onAdd={addToCart} />
        <CartPanel
          cart={cart}
          catalog={catalog}
          totalPrice={totalPrice}
          onRemove={removeFromCart}
          onCheckout={handleCheckout}
        />
      </div>
    </div>
  );
};
