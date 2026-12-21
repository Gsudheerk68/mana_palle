import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";
import { CATEGORIES } from "../utils/format";

export default function StoreProducts() {
  const { id } = useParams();
  const { user } = useAuth();
  const { cart, itemCount, addItem, setQuantity, getQuantity } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [inStock, setInStock] = useState(false);

  const [loadingStore, setLoadingStore] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState("");

  // Load the store once
  useEffect(() => {
    setLoadingStore(true);
    setError("");
    api
      .get(`/stores/${id}`)
      .then(({ data }) => setStore(data.store))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoadingStore(false));
  }, [id]);

  // Load products whenever filters change (debounced)
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoadingProducts(true);
      try {
        const { data } = await api.get(`/products/store/${id}`, {
          params: {
            search: search || undefined,
            category: category || undefined,
            inStock: inStock ? "true" : undefined,
          },
        });
        if (!cancelled) setProducts(data.products);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoadingProducts(false);
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [id, search, category, inStock]);

  const handleAdd = (product) => {
    if (!user) {
      toast("Please log in to add items to your cart");
      navigate("/login", { state: { from: location } });
      return;
    }

    let result = addItem(product, store);

    if (result === "different-store") {
      const ok = window.confirm(
        `Your cart has items from ${cart.store.name}. Clear it and start a new cart from ${store.name}?`
      );
      if (!ok) return;
      result = addItem(product, store, { replace: true });
    }

    if (result === "max") toast.error("No more stock available");
    else if (result === "out-of-stock") toast.error("This item is out of stock");
    else if (result === "added") toast.success(`${product.name} added to cart`);
  };

  if (loadingStore) return <div className="center-screen">Loading store...</div>;
  if (error && !store) {
    return (
      <div className="container page">
        <div className="form-error">{error}</div>
        <Link to="/stores">← Back to stores</Link>
      </div>
    );
  }

  const canOrder = !user || user.role === "customer";

  return (
    <div className="container page">
      <Link to="/stores" className="back-link">← All stores</Link>

      <div className="card store-header">
        <div>
          <h1>{store.name}</h1>
          {store.description && <p className="muted">{store.description}</p>}
          <p>📍 {store.village} · <span className="muted">{store.address}</span></p>
          {store.phone && <p className="muted">📞 {store.phone}</p>}
        </div>
        <span className={`badge ${store.isOpen ? "badge-green" : "badge-grey"}`}>
          {store.isOpen ? "Open" : "Closed"}
        </span>
      </div>

      {!store.isOpen && (
        <div className="form-error">This store is currently closed and not taking orders.</div>
      )}

      <div className="filters">
        <input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <label className="check">
          <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
          In stock only
        </label>
      </div>

      {loadingProducts ? (
        <div className="center-screen">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="card empty">No products found.</div>
      ) : (
        <div className="grid">
          {products.map((p) => (
            <ProductCard
              key={p._id}
              product={p}
              quantity={getQuantity(p._id)}
              canOrder={canOrder}
              disabled={!store.isOpen}
              onAdd={handleAdd}
              onSetQuantity={setQuantity}
            />
          ))}
        </div>
      )}

      {canOrder && user && itemCount > 0 && (
        <Link to="/cart" className="btn btn-primary floating-cart">
          View cart ({itemCount})
        </Link>
      )}
    </div>
  );
}
