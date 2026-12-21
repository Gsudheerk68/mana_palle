import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";

export default function Cart() {
  const { cart, totalAmount, itemCount, setQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  if (cart.items.length === 0) {
    return (
      <div className="container page">
        <h1>Your Cart</h1>
        <div className="card empty">
          <p>Your cart is empty.</p>
          <Link to="/stores" className="btn btn-primary" style={{ marginTop: 12 }}>
            Browse stores
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page">
      <h1>Your Cart</h1>
      <p className="muted">
        Ordering from{" "}
        <Link to={`/stores/${cart.store._id}`}><strong>{cart.store.name}</strong></Link>
        {cart.store.village ? ` · ${cart.store.village}` : ""}
      </p>

      <div className="cart-layout">
        <div className="card cart-items">
          {cart.items.map((item) => (
            <div className="cart-row" key={item.productId}>
              <div className="cart-info">
                <strong>{item.name}</strong>
                <span className="muted">
                  {formatPrice(item.price)} / {item.unit}
                </span>
              </div>

              <div className="stepper">
                <button className="btn btn-outline btn-sm" onClick={() => setQuantity(item.productId, item.quantity - 1)}>−</button>
                <span className="stepper-qty">{item.quantity}</span>
                <button
                  className="btn btn-outline btn-sm"
                  disabled={item.quantity >= item.stock}
                  onClick={() => setQuantity(item.productId, item.quantity + 1)}
                >
                  +
                </button>
              </div>

              <div className="cart-line-total">{formatPrice(item.price * item.quantity)}</div>

              <button className="link-btn" onClick={() => removeItem(item.productId)}>Remove</button>
            </div>
          ))}
        </div>

        <div className="card cart-summary">
          <h3>Order summary</h3>
          <div className="summary-row">
            <span>Items ({itemCount})</span>
            <span>{formatPrice(totalAmount)}</span>
          </div>
          <div className="summary-row">
            <span>Payment</span>
            <span>Cash on delivery</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>{formatPrice(totalAmount)}</span>
          </div>

          <button className="btn btn-primary btn-block" onClick={() => navigate("/checkout")}>
            Proceed to checkout
          </button>
          <button
            className="btn btn-outline btn-block"
            style={{ marginTop: 8 }}
            onClick={() => window.confirm("Remove all items from your cart?") && clearCart()}
          >
            Clear cart
          </button>
        </div>
      </div>
    </div>
  );
}
