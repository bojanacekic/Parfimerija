import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IProcessingAPI } from "../api/processing/IProcessingAPI";
import { useAuth } from "../hooks/useAuthHook";

interface Props {
  processingAPI: IProcessingAPI;
}

const ProcessingPage: React.FC<Props> = ({ processingAPI }) => {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [perfumeType, setPerfumeType] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [volume, setVolume] = useState<150 | 250>(150);

  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleProcess = async () => {
    try {
      setError(null);

      if (!token) {
        setError("Niste prijavljeni.");
        return;
      }

      const res = await processingAPI.processPerfume(
        token,
        perfumeType,
        quantity,
        volume
      );

      setResult(res);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || "Greška pri preradi");
    }
  };

  return (
    <div style={{ padding: 40, maxWidth: 600, margin: "0 auto" }}>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 30,
        }}
      >
        <h2>Prerada parfema</h2>

        <button onClick={() => navigate(-1)} className="btn btn-ghost">
          Nazad
        </button>
      </div>

      {/* FORM */}
      <div className="card" style={{ padding: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <label>Tip parfema</label>
          <input
            style={{
              width: "100%",
              marginTop: 6,
              padding: "10px 12px",
              fontSize: "16px",
              borderRadius: "6px",
            }}
            value={perfumeType}
            onChange={(e) => setPerfumeType(e.target.value)}
            placeholder="npr. Nana"
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label>Količina</label>
          <input
            type="number"
            style={{ width: "100%", marginTop: 6 }}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label>Zapremina</label>
          <select
            style={{ width: "100%", marginTop: 6 }}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value) as 150 | 250)}
          >
            <option value={150}>150 ml</option>
            <option value={250}>250 ml</option>
          </select>
        </div>

        <button
          onClick={handleProcess}
          className="btn btn-accent"
          style={{ width: "100%" }}
        >
          Pokreni preradu
        </button>
      </div>

      {/* RESULT */}
      {result && (
        <div className="card" style={{ marginTop: 30, padding: 24 }}>
          <h4>Rezultat prerade</h4>

          <p><b>Tip:</b> {result.perfumeType}</p>
          <p><b>Količina:</b> {result.quantity}</p>
          <p><b>Zapremina:</b> {result.volumeMl} ml</p>
        </div>
      )}

      {error && (
        <p style={{ color: "red", marginTop: 20 }}>{error}</p>
      )}
    </div>
  );
};

export default ProcessingPage;
