import { useState } from "react";
import Modal from "./Modal";

const QUICK_REASONS = [
  "Item(s) out of stock",
  "Store is closing for the day",
  "Can't deliver to this village",
];

export default function RejectModal({ order, busy, onConfirm, onCancel }) {
  const [reason, setReason] = useState("");

  return (
    <Modal title={`Reject order #${order._id.slice(-6).toUpperCase()}`} onClose={onCancel}>
      <p className="muted" style={{ marginBottom: 12 }}>
        The customer will see this reason. Stock for the items is added back automatically.
      </p>

      <div className="chips">
        {QUICK_REASONS.map((r) => (
          <button type="button" key={r} className={`chip ${reason === r ? "active" : ""}`} onClick={() => setReason(r)}>
            {r}
          </button>
        ))}
      </div>

      <div className="field">
        <label htmlFor="reject-reason">Reason (optional)</label>
        <textarea id="reject-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>

      <div className="modal-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>Keep order</button>
        <button type="button" className="btn btn-danger" disabled={busy} onClick={() => onConfirm(reason.trim())}>
          {busy ? "Rejecting..." : "Reject order"}
        </button>
      </div>
    </Modal>
  );
}
