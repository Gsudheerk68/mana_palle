import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../api";
import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/StatCard";
import { formatPrice } from "../../utils/format";

export default function Dashboard() {
  const { setStore } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    api
      .get("/dashboard/store")
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const toggleOpen = async () => {
    setToggling(true);
    try {
      const { data: res } = await api.put("/stores/mine", { isOpen: !data.store.isOpen });
      setStore(res.store); // keeps the navbar/context in sync
      setData((prev) => ({ ...prev, store: { ...prev.store, isOpen: res.store.isOpen } }));
      toast.success(res.store.isOpen ? "Store is now open" : "Store is now closed");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setToggling(false);
    }
  };

  if (loading) return <div className="center-screen">Loading dashboard...</div>;
  if (error) {
    return (
      <div className="container page">
        <div className="form-error">{error}</div>
      </div>
    );
  }

  const { store, orders, ordersToday, totalProducts, revenue, lowStock } = data;
  const inProgress = orders.accepted + orders.shipped;

  return (
    <div className="container page">
      <div className="detail-head">
        <div>
          <h1>{store.name}</h1>
          <p className="muted">Store dashboard</p>
        </div>
        <div className="store-toggle">
          <span className={`badge ${store.isOpen ? "badge-green" : "badge-grey"}`}>
            {store.isOpen ? "Open for orders" : "Closed"}
          </span>
          <button className="btn btn-outline btn-sm" disabled={toggling} onClick={toggleOpen}>
            {store.isOpen ? "Close store" : "Open store"}
          </button>
        </div>
      </div>

      {orders.placed > 0 && (
        <div className="notice notice-alert">
          🔔 You have <strong>{orders.placed}</strong> new order{orders.placed > 1 ? "s" : ""} waiting for a response.{" "}
          <Link to="/store/orders">View orders</Link>
        </div>
      )}

      <div className="stats-grid">
        <StatCard label="New orders" value={orders.placed} hint="Waiting for you" tone={orders.placed > 0 ? "alert" : "default"} to="/store/orders" />
        <StatCard label="In progress" value={inProgress} hint={`${orders.accepted} to ship · ${orders.shipped} shipped`} to="/store/orders" />
        <StatCard label="Delivered" value={orders.delivered} hint="All time" />
        <StatCard label="Orders today" value={ordersToday} />
        <StatCard label="Revenue" value={formatPrice(revenue)} hint="From delivered orders" tone="good" />
        <StatCard label="Products" value={totalProducts} hint="Listed in your store" to="/store/products" />
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h3 style={{ marginBottom: 10 }}>Low stock (5 or fewer)</h3>
        {lowStock.length === 0 ? (
          <p className="muted">All products are well stocked.</p>
        ) : (
          <>
            {lowStock.map((p) => (
              <div className="summary-row" key={p._id}>
                <span>{p.name}</span>
                <span className={p.stock === 0 ? "text-danger" : "text-warn"}>
                  {p.stock === 0 ? "Out of stock" : `${p.stock} ${p.unit} left`}
                </span>
              </div>
            ))}
            <Link to="/store/products" className="btn btn-outline btn-sm" style={{ marginTop: 10 }}>
              Manage products
            </Link>
          </>
        )}
      </div>

      <p className="muted" style={{ marginTop: 14, fontSize: "0.85rem" }}>
        Rejected: {orders.rejected} · Cancelled by customers: {orders.cancelled}
      </p>
    </div>
  );
}
