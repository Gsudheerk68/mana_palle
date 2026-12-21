import { useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";

export default function Checkout() {
  const { user } = useAuth();
  const { cart, totalAmount, clearCart } = useCart();
  const navigate = useNavigate();
  const placedRef = useRef(false); // stops the empty-cart redirect after a successful order

  const [form, setForm] = useState({
    deliveryName: user.name || "",
    deliveryPhone: user.phone || "",
    deliveryVillage: user.village || "",
    deliveryAddress: user.address || "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (cart.items.length === 0 && !placedRef.current) {
    return <Navigate to="/cart" replace />;
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^\d{10}$/.test(form.deliveryPhone)) {
      return setError("Enter a valid 10-digit phone number");
    }
    if (!form.deliveryVillage.trim() || !form.deliveryAddress.trim()) {
      return setError("Village and address are required for delivery");
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/orders", {
        items: cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        ...form,
      });
      placedRef.current = true;
      clearCart();
      toast.success("Order placed!");
      navigate(`/orders/${data.order._id}`, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page">
      <h1>Checkout</h1>
      <p className="muted">
        Ordering from <strong>{cart.store.name}</strong>
        {cart.store.village ? ` · ${cart.store.village}` : ""}
      </p>

      <div className="cart-layout">
        <form className="card" onSubmit={handleSubmit}>
          <h3 style={{ marginBottom: 14 }}>Delivery details</h3>

          {error && (
            <div className="form-error">
              {error} <Link to="/cart">Review your cart</Link>
            </div>
          )}

          <div className="row">
            <div className="field">
              <label htmlFor="deliveryName">Name</label>
              <input id="deliveryName" name="deliveryName" value={form.deliveryName} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="deliveryPhone">Phone</label>
              <input id="deliveryPhone" name="deliveryPhone" inputMode="numeric" maxLength={10} value={form.deliveryPhone} onChange={handleChange} required />
            </div>
          </div>

          <div className="field">
            <label htmlFor="deliveryVillage">Village</label>
            <input id="deliveryVillage" name="deliveryVillage" value={form.deliveryVillage} onChange={handleChange} required />
          </div>

          <div className="field">
            <label htmlFor="deliveryAddress">Address / landmark</label>
            <textarea id="deliveryAddress" name="deliveryAddress" rows={3} value={form.deliveryAddress} onChange={handleChange} required />
          </div>

          <div className="notice">💵 Payment: Cash on delivery</div>

          <button className="btn btn-primary btn-block" disabled={submitting} style={{ marginTop: 14 }}>
            {submitting ? "Placing order..." : `Place order · ${formatPrice(totalAmount)}`}
          </button>
        </form>

        <div className="card cart-summary">
          <h3>Your items</h3>
          {cart.items.map((i) => (
            <div className="summary-row" key={i.productId}>
              <span>{i.name} × {i.quantity}</span>
              <span>{formatPrice(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>{formatPrice(totalAmount)}</span>
          </div>
          <Link to="/cart" className="btn btn-outline btn-block">Edit cart</Link>
        </div>
      </div>
    </div>
  );
}
