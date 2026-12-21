import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../api";
import StatusBadge from "../components/StatusBadge";
import { ACTIVE_STATUSES, STATUS_META, formatDateTime, formatPrice } from "../utils/format";

const STEPS = ["placed", "accepted", "shipped", "delivered"];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(
    async (silent = false) => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data.order);
        setError("");
      } catch (err) {
        if (!silent) setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    load();
  }, [load]);

  // Auto-refresh while the order is still moving
  useEffect(() => {
    if (!order || !ACTIVE_STATUSES.includes(order.status)) return;
    const timer = setInterval(() => load(true), 30000);
    return () => clearInterval(timer);
  }, [order, load]);

  const handleCancel = async () => {
    if (!window.confirm("Cancel this order?")) return;
    setCancelling(true);
    try {
      const { data } = await api.put(`/orders/${id}/cancel`);
      // The cancel response isn't populated, so only merge the fields that changed
      setOrder((prev) => ({
        ...prev,
        status: data.order.status,
        statusHistory: data.order.statusHistory,
      }));
      toast.success("Order cancelled");
    } catch (err) {
      toast.error(getErrorMessage(err));
      load(true); // status may have changed (e.g. the store accepted it)
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="center-screen">Loading order...</div>;
  if (error || !order) {
    return (
      <div className="container page">
        <div className="form-error">{error || "Order not found"}</div>
        <Link to="/orders">← Back to my orders</Link>
      </div>
    );
  }

  const stepIndex = STEPS.indexOf(order.status);
  const closed = order.status === "rejected" || order.status === "cancelled";
  const closingNote = order.statusHistory?.[order.statusHistory.length - 1]?.note;

  return (
    <div className="container page">
      <Link to="/orders" className="back-link">← My orders</Link>

      <div className="detail-head">
        <div>
          <h1>Order #{order._id.slice(-6).toUpperCase()}</h1>
          <p className="muted">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {closed ? (
        <div className="form-error">
          This order was {STATUS_META[order.status].label.toLowerCase()}.
          {closingNote ? ` ${closingNote}.` : ""}
        </div>
      ) : (
        <div className="card progress">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={`progress-step ${i < stepIndex ? "done" : ""} ${i === stepIndex ? "current" : ""}`}
            >
              <div className="progress-dot">{i < stepIndex ? "✓" : i + 1}</div>
              <span>{STATUS_META[s].label}</span>
            </div>
          ))}
        </div>
      )}

      <div className="cart-layout">
        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Items</h3>
          {order.items.map((i) => (
            <div className="summary-row" key={i.product}>
              <span>
                {i.name} <span className="muted">({formatPrice(i.price)}/{i.unit}) × {i.quantity}</span>
              </span>
              <span>{formatPrice(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="summary-row summary-total">
            <span>Total ({order.paymentMethod === "COD" ? "Cash on delivery" : order.paymentMethod})</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </div>

          {order.status === "placed" && (
            <button className="btn btn-danger" disabled={cancelling} onClick={handleCancel}>
              {cancelling ? "Cancelling..." : "Cancel order"}
            </button>
          )}
          {order.status === "placed" && (
            <p className="muted" style={{ marginTop: 8, fontSize: "0.85rem" }}>
              You can cancel until the store accepts your order.
            </p>
          )}
        </div>

        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 8 }}>Delivery to</h3>
            <p><strong>{order.deliveryName}</strong></p>
            <p>{order.deliveryAddress}</p>
            <p>{order.deliveryVillage}</p>
            <p className="muted">📞 {order.deliveryPhone}</p>
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 8 }}>Store</h3>
            <p>
              <Link to={`/stores/${order.store._id}`}><strong>{order.store.name}</strong></Link>
            </p>
            <p className="muted">{order.store.address}, {order.store.village}</p>
            {order.store.phone && <p className="muted">📞 {order.store.phone}</p>}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 8 }}>History</h3>
            <ul className="history">
              {[...order.statusHistory].reverse().map((h, idx) => (
                <li key={idx}>
                  <StatusBadge status={h.status} />
                  <span className="muted"> {formatDateTime(h.at)}</span>
                  {h.note && <div className="muted history-note">{h.note}</div>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
