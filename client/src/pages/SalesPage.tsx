
import React, { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuthHook";
import { ISalesAPI } from "../api/sales/ISalesAPI";
import { PerfumeDTO } from "../models/sales/PerfumeDTO";
import { CartItemDTO } from "../models/sales/CartItemDTO";
import { CheckoutResponseDTO } from "../models/sales/CheckoutResponseDTO";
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
      } catch (err) {
        console.error("[SalesPage] Error loading catalog:", err);
        setError("Greška pri učitavanju kataloga");
      } finally {
        setLoading(false);
      }
    };

    loadCatalog();
  }, [token, salesAPI]);

  const addToCart = (parfemId: number) => {
    const perfume = catalog.find((p) => p.id === parfemId);

    if (!perfume) {
      alert("Parfem nije pronađen u katalogu");
      return;
    }

    setCart((prev) => {
      const found = prev.find((i) => i.parfemId === parfemId);

      if (found) {
        const newQuantity = found.kolicina + 1;

        // Proveri da li prelazi dostupnost
        if (newQuantity > perfume.dostupno) {
          alert(
            `Nije moguće dodati više. Dostupno samo ${perfume.dostupno} komada.`
          );
          return prev;
        }

        return prev.map((i) =>
          i.parfemId === parfemId ? { ...i, kolicina: newQuantity } : i
        );
      }

      // Novi item
      if (perfume.dostupno <= 0) {
        alert("Parfem nije dostupan na stanju");
        return prev;
      }

      return [...prev, { parfemId, kolicina: 1 }];
    });
  };

  const removeFromCart = (parfemId: number) => {
    setCart((prev) => prev.filter((i) => i.parfemId !== parfemId));
  };

  const updateQuantity = (parfemId: number, kolicina: number) => {
    if (kolicina <= 0) {
      removeFromCart(parfemId);
      return;
    }

    const perfume = catalog.find((p) => p.id === parfemId);

    if (perfume && kolicina > perfume.dostupno) {
      alert(`Maksimalna dostupna količina: ${perfume.dostupno}`);
      return;
    }

    setCart((prev) =>
      prev.map((i) => (i.parfemId === parfemId ? { ...i, kolicina } : i))
    );
  };

  const totalPrice = cart.reduce((sum, item) => {
    const perfume = catalog.find((p) => p.id === item.parfemId);
    if (!perfume) return sum;
    return sum + perfume.cena * item.kolicina;
  }, 0);

  const handleCheckout = async (
    tipProdaje: "MALOPRODAJA" | "VELEPRODAJA",
    nacinPlacanja: "GOTOVINA" | "UPLATA" | "KARTICA"
  ) => {
    if (!token) return;

    // Pre slanja, proveri još jednom da li su svi parfemi dostupni
    const validationErrors: string[] = [];

    for (const item of cart) {
      const perfume = catalog.find((p) => p.id === item.parfemId);

      if (!perfume) {
        validationErrors.push(`Parfem ID ${item.parfemId} nije pronađen`);
        continue;
      }

      if (item.kolicina > perfume.dostupno) {
        validationErrors.push(
          `${perfume.naziv}: Traženo ${item.kolicina}, dostupno ${perfume.dostupno}`
        );
      }
    }

    if (validationErrors.length > 0) {
      alert(
        `Nemoguće izvršiti kupovinu:\n\n${validationErrors.join(
          "\n"
        )}\n\nOsvežite katalog i pokušajte ponovo.`
      );

      // Osveži katalog
      try {
        const freshCatalog = await salesAPI.getCatalog(token);
        setCatalog(freshCatalog);
      } catch (e) {
        console.error("[SalesPage] Error refreshing catalog:", e);
      }

      return;
    }

    const payload = {
      items: cart,
      tipProdaje,
      nacinPlacanja,
    };

    try {
      console.log("[SalesPage] Checkout payload:", payload);

      const result: CheckoutResponseDTO = await salesAPI.checkout(
        token,
        payload
      );
      console.log("[SalesPage] Checkout result:", result);

      if (!result.success) {
        // Prikaz detaljne greške
        let errorMessage = result.message || "Greška pri checkout-u";

        if (result.unavailableItems && result.unavailableItems.length > 0) {
          const itemDetails = result.unavailableItems
            .map(
              (item) =>
                `• ${item.naziv}: Traženo ${item.requested}, dostupno ${item.available}`
            )
            .join("\n");

          errorMessage = `${errorMessage}\n\nDetalji:\n${itemDetails}`;
        }

        alert(errorMessage);

        // Osveži katalog da vidiš trenutnu dostupnost
        const freshCatalog = await salesAPI.getCatalog(token);
        setCatalog(freshCatalog);

        return;
      }

      // Uspešna kupovina
      setCart([]);

      alert(
        `Kupovina uspešna! \n\nRačun: ${
          result.receipt?.brojRacuna || "N/A"
        }\nIznos: ${result.receipt?.iznosZaNaplatu || totalPrice} RSD`
      );

      // Osveži katalog
      const freshCatalog = await salesAPI.getCatalog(token);
      console.log("[SalesPage] Fresh catalog after checkout:", freshCatalog);
      setCatalog(freshCatalog);
    } catch (e) {
      console.error("[SalesPage] Checkout error:", e);

      const errorMsg =
        e instanceof Error ? e.message : "Greška pri checkout-u";
      alert(`Greška: ${errorMsg}`);

      // Osveži katalog i nakon greške
      try {
        const freshCatalog = await salesAPI.getCatalog(token);
        setCatalog(freshCatalog);
      } catch (refreshErr) {
        console.error("[SalesPage] Error refreshing catalog:", refreshErr);
      }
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
        <div
          className="card"
          style={{
            padding: 20,
            backgroundColor: "rgba(196, 43, 28, 0.15)",
            borderColor: "var(--win11-close-hover)",
          }}
        >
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