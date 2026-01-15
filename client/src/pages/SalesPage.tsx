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
  
};

export const SalesPage: React.FC<Props> = ({ salesAPI }) => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [catalog, setCatalog] = useState<PerfumeDTO[]>([]);
  const [cart, setCart] = useState<CartItemDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  // Učitaj katalog
  useEffect(() => {
    if (!token) return;

    const loadCatalog = async () => {
      try {
        setLoading(true);
        setError("");
        console.log("[SalesPage] Loading catalog...");
        
        const data = await salesAPI.getCatalog(token);
        console.log("[SalesPage] Catalog loaded:", data);
        
        setCatalog(data);
      } catch (err: any) {
        console.error("[SalesPage] Error loading catalog:", err);
        setError(err?.response?.data?.message || "Greška pri učitavanju kataloga");
      } finally {
        setLoading(false);
      }
    };

    loadCatalog();
  }, [token, salesAPI]);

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

  const updateQuantity = (parfemId: number, kolicina: number) => {
    if (kolicina <= 0) {
      removeFromCart(parfemId);
      return;
    }
    
    setCart(prev =>
      prev.map(i =>
        i.parfemId === parfemId ? { ...i, kolicina } : i
      )
    );
  };

  const totalPrice = cart.reduce((sum, item) => {
    const perfume = catalog.find(p => p.id === item.parfemId);
    if (!perfume) return sum;
    return sum + perfume.cena * item.kolicina;
  }, 0);

  const handleCheckout = async (
  tipProdaje: "MALOPRODAJA" | "VELEPRODAJA",
  nacinPlacanja: "GOTOVINA" | "UPLATA" | "KARTICA"
) => {
  if (!token) return;

  const payload = {
    items: cart,
    tipProdaje,
    nacinPlacanja,
  };

  try {
    console.log("[SalesPage] Checkout payload:", payload);

    const result = await salesAPI.checkout(token, payload as any);
    console.log("[SalesPage] Checkout result:", result);

    
    setCatalog(prev =>
      prev.map(p => {
        const soldQty = cart.find(i => i.parfemId === p.id)?.kolicina ?? 0;
        return soldQty > 0
          ? { ...p, dostupno: Math.max(0, p.dostupno - soldQty) }
          : p;
      })
    );

    
    setCart([]);

    alert(
      `Kupovina uspešna!\nRačun: ${result.receipt?.brojRacuna || "N/A"}\nIznos: ${
        result.receipt?.iznosZaNaplatu || totalPrice
      } RSD`
    );

   
    //const fresh = await salesAPI.getCatalog(token);
    //console.log(
      //"[SalesPage] Catalog after checkout:",
      //fresh.map(x => ({ id: x.id, dostupno: x.dostupno }))
    //);
    //setCatalog(fresh);
  } catch (e) {
    console.error("[SalesPage] Checkout error:", e);
    alert("Greška pri checkout-u");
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

      {loading && (
        <div style={{ textAlign: "center", padding: 40 }}>
          <div className="spinner"></div>
          <p style={{ marginTop: 10 }}>Učitavanje kataloga...</p>
        </div>
      )}

      {error && (
        <div className="card" style={{ 
          padding: 20, 
          backgroundColor: "rgba(196, 43, 28, 0.15)",
          borderColor: "var(--win11-close-hover)"
        }}>
          <p style={{ color: "var(--win11-text-primary)" }}>{error}</p>
          <button 
            className="btn btn-accent" 
            style={{ marginTop: 10 }}
            onClick={() => window.location.reload()}
          >
            Pokušaj ponovo
          </button>
        </div>
      )}

      {!loading && !error && (
        <div style={{ display: "flex", gap: 20, marginTop: 20 }}>
          <CatalogPanel catalog={catalog} onAdd={addToCart} />
          <CartPanel
            cart={cart}
            catalog={catalog}
            totalPrice={totalPrice}
            onRemove={removeFromCart}
            onUpdateQuantity={updateQuantity}
            onCheckout={handleCheckout}
          />
        </div>
      )}
    </div>
  );
};