import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api";
import StoreCard from "../components/StoreCard";

export default function Stores() {
  const [search, setSearch] = useState("");
  const [village, setVillage] = useState("");
  const [openOnly, setOpenOnly] = useState(false);

  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/stores", {
          params: {
            search: search || undefined,
            village: village || undefined,
            openOnly: openOnly ? "true" : undefined,
          },
        });
        if (!cancelled) setStores(data.stores);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, village, openOnly]);

  return (
    <div className="container page">
      <h1>Browse Stores</h1>
      <p className="muted">Find a grocery store near you and order from it.</p>

      <div className="filters">
        <input
          placeholder="Search store name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          placeholder="Filter by village / town..."
          value={village}
          onChange={(e) => setVillage(e.target.value)}
        />
        <label className="check">
          <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} />
          Open now
        </label>
      </div>

      {error && <div className="form-error">{error}</div>}

      {loading ? (
        <div className="center-screen">Loading stores...</div>
      ) : stores.length === 0 ? (
        <div className="card empty">No stores found. Try a different search.</div>
      ) : (
        <div className="grid">
          {stores.map((s) => (
            <StoreCard key={s._id} store={s} />
          ))}
        </div>
      )}
    </div>
  );
}
