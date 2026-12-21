import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../api";
import StatusBadge from "../../components/StatusBadge";
import RejectModal from "../../components/RejectModal";
import { formatDateTime, formatPrice } from "../../utils/format";

const TABS = [
  { key: "placed", label: "New" },
  { key: "accepted", label: "To ship" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "closed", label: "Cancelled / Rejected" },
  { key: "all", label: "All" },
];

const tabOf = (status) => (["rejected", "cancelled"].includes(status) ? "closed" : status);

export default function StoreOrders() {
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState("placed");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [rejecting, setRejecting] = useState(null);

  const load = useCallback(async (silent = false) => {
    try {
      const { data } = await api.get("/orders/store");
      setOrders(data.orders);
      setError("");
    } catch (err) {
      if (!silent) setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(() => load(true), 30000);
    return () => clearInterval(timer);
  }, [load]);

  // Moves an order forward. The API response isn't populated with customer
  // details, so only the changed fields are merged into the list.
  const runAction = async (order, endpoint, body, successMsg) => {
    setBusyId(order._id);
    try {
      const { data } = await api.put(`/orders/${order._id}/${endpoint}`, body);
      setOrders((prev) =>
        prev.map((o) =>
          o._id === order._id
            ? { ...o, status: data.order.status, statusHistory: data.order.statusHistory }
            : o
        )
      );
      toast.success(successMsg);
      setRejecting(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
      load(true); // e.g. the customer cancelled while this page was open
      setRejecting(null);
    } finally {
      setBusyId(null);
    }
  };

  const counts = useMemo(() => {
    const c = { all: orders.length, placed: 0, accepted: 0, shipped: 0, delivered: 0, closed: 0 };
    orders.forEach((o) => {
      c[tabOf(o.status)] += 1;
    });
    return c;
  }, [orders]);

  const visible = useMemo(() => {
    const list = orders.filter((o) => tab === "all" || tabOf(o.status) === tab);
    // New orders: oldest first (first come, first served). Others: newest first.
    return [...list].sort((a, b) =>
      tab === "placed"
        ? new Date(a.createdAt) - new Date(b.createdAt)
        : new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [orders, tab]);

  if (loading) return <div className="center-screen">Loading orders...</div>;

  return (
    <div className="container page">
      <div className="detail-head">
        <div>
          <h1>Incoming Orders</h1>
          <p className="muted">Accept orders, ship them, and mark them delivered.</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => load()}>↻ Refresh</button>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.key} className={`tab ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)}>
            {t.label}
            <span className="tab-count">{counts[t.key]}</span>
          </button>
        ))}
      </div>

      {error && <div className="form-error">{error}</div>}

      {visible.length === 0 ? (
        <div className="card empty">
          {orders.length === 0 ? "No orders yet. They'll appear here when villagers order from your store." : "No orders in this view."}
        </div>
      ) : (
        <div className="order-list">
          {visible.map((o) => {
            const busy = busyId === o._id;
            const lastNote = o.statusHistory?.[o.statusHistory.length - 1]?.note;

            return (
              <div key={o._id} className={`card manage-order ${o.status === "placed" ? "is-new" : ""}`}>
                <div className="order-card-top">
                  <div>
                    <strong>#{o._id.slice(-6).toUpperCase()}</strong>
                    <div className="muted order-date">{formatDateTime(o.createdAt)}</div>
                  </div>
                  <StatusBadge status={o.status} />
                </div>

                <div className="manage-cols">
                  <div>
                    <div className="mini-title">Items</div>
                    {o.items.map((i) => (
                      <div className="summary-row" key={i.product}>
                        <span>{i.name} <span className="muted">× {i.quantity} {i.unit}</span></span>
                        <span>{formatPrice(i.price * i.quantity)}</span>
                      </div>
                    ))}
                    <div className="summary-row summary-total" style={{ marginBottom: 0 }}>
                      <span>Total (cash on delivery)</span>
                      <span>{formatPrice(o.totalAmount)}</span>
                    </div>
                  </div>

                  <div>
                    <div className="mini-title">Deliver to</div>
                    <p><strong>{o.deliveryName}</strong></p>
                    <p>{o.deliveryAddress}</p>
                    <p>{o.deliveryVillage}</p>
                    <p>
                      📞 <a href={`tel:${o.deliveryPhone}`}>{o.deliveryPhone}</a>
                    </p>
                  </div>
                </div>

                {["rejected", "cancelled"].includes(o.status) && lastNote && (
                  <p className="muted" style={{ marginTop: 10 }}>Note: {lastNote}</p>
                )}

                {o.status === "placed" && (
                  <div className="manage-actions">
                    <button className="btn btn-primary" disabled={busy} onClick={() => runAction(o, "accept", {}, "Order accepted")}>
                      {busy ? "Please wait..." : "Accept order"}
                    </button>
                    <button className="btn btn-outline" disabled={busy} onClick={() => setRejecting(o)}>Reject</button>
                  </div>
                )}

                {o.status === "accepted" && (
                  <div className="manage-actions">
                    <button className="btn btn-primary" disabled={busy} onClick={() => runAction(o, "ship", {}, "Order marked as shipped")}>
                      {busy ? "Please wait..." : "Mark as shipped"}
                    </button>
                  </div>
                )}

                {o.status === "shipped" && (
                  <div className="manage-actions">
                    <button className="btn btn-primary" disabled={busy} onClick={() => runAction(o, "deliver", {}, "Order marked as delivered")}>
                      {busy ? "Please wait..." : "Mark as delivered"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {rejecting && (
        <RejectModal
          order={rejecting}
          busy={busyId === rejecting._id}
          onCancel={() => setRejecting(null)}
          onConfirm={(reason) => runAction(rejecting, "reject", { reason }, "Order rejected")}
        />
      )}
    </div>
  );
}
