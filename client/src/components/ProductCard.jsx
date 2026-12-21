import { formatPrice } from "../utils/format";

export default function ProductCard({
  product,
  quantity = 0,
  canOrder = true,   // false for store owners (view only)
  disabled = false,  // true when the store is closed
  onAdd,
  onSetQuantity,
}) {
  const outOfStock = product.stock < 1;
  const atMax = quantity >= product.stock;

  return (
    <div className={`card product-card ${outOfStock ? "is-out" : ""}`}>
      <span className="product-category">{product.category}</span>
      <h3>{product.name}</h3>
      {product.description && <p className="muted product-desc">{product.description}</p>}

      <div className="product-price">
        {formatPrice(product.price)} <span className="muted">/ {product.unit}</span>
      </div>

      <div className="product-stock">
        {outOfStock ? (
          <span className="badge badge-grey">Out of stock</span>
        ) : product.stock <= 5 ? (
          <span className="badge badge-orange">Only {product.stock} left</span>
        ) : (
          <span className="muted">In stock</span>
        )}
      </div>

      {canOrder &&
        (quantity > 0 ? (
          <div className="stepper">
            <button className="btn btn-outline btn-sm" onClick={() => onSetQuantity(product._id, quantity - 1)}>−</button>
            <span className="stepper-qty">{quantity}</span>
            <button
              className="btn btn-outline btn-sm"
              disabled={atMax || disabled}
              onClick={() => onSetQuantity(product._id, quantity + 1)}
            >
              +
            </button>
          </div>
        ) : (
          <button
            className="btn btn-primary btn-block"
            disabled={outOfStock || disabled}
            onClick={() => onAdd(product)}
          >
            Add to cart
          </button>
        ))}
    </div>
  );
}
