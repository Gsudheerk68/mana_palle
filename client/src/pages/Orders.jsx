import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api";
import StatusBadge from "../components/StatusBadge";
import { ACTIVE_STATUSES, formatDateTime, formatPrice } from "../utils/format";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "closed", label: "Cancelled / Rejected" },
];

const matches = (filter, status) =>
  filter === "all" ||
  (filter === "active" && ACTIVE_STATUSES.includes(status)) ||
  (filter === "delivered" && status === "delivered") ||
  (filter === "closed" && ["cancelled", "rejected"].includes(status));

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/orders/my")
      .then(({ data }) => setOrders(data.orders))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const visible = orders.filter((o) => matches(filter, o.status));

  return (
    <div className="container page">
      <h1>My Orders</h1>
      <p className="muted">Track your orders and see past purchases.</p>

      <div className="tabs">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`tab ${filter === f.key ? "active" : ""}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <div className="form-error">{error}</div>}

      {loading ? (
        <div className="center-screen">Loading orders...</div>
      ) : visible.length === 0 ? (
        <div className="card empty">
          <p>{orders.length === 0 ? "You haven't placed any orders yet." : "No orders in this view."}</p>
          {orders.length === 0 && (
            <Link to="/stores" className="btn btn-primary" style={{ marginTop: 12 }}>
              Browse stores
            </Link>
          )}
        </div>
      ) : (
        <div className="order-list">
          {visible.map((o) => (
            <Link key={o._id} to={`/orders/${o._id}`} className="card order-card">
              <div className="order-card-top">
                <div>
                  <strong>{o.store?.name || "Store"}</strong>
                  <div className="muted order-date">{formatDateTime(o.createdAt)}</div>
                </div>
                <StatusBadge status={o.status} />
              </div>
              <p className="order-items">
                {o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
              </p>
              <div className="order-card-bottom">
                <span className="muted">{o.items.length} item{o.items.length > 1 ? "s" : ""}</span>
                <strong>{formatPrice(o.totalAmount)}</strong>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
