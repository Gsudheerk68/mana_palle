import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../api";
import Modal from "../../components/Modal";
import ProductForm from "../../components/ProductForm";
import { CATEGORIES, formatPrice } from "../../utils/format";

const LOW_STOCK = 5;

// Inline stock editor: saves on Enter or when the field loses focus
function StockInput({ product, onCommit }) {
  const [value, setValue] = useState(String(product.stock));
  const [busy, setBusy] = useState(false);

  useEffect(() => setValue(String(product.stock)), [product.stock]);

  const commit = async () => {
    const n = Number(value);
    if (value === "" || !Number.isInteger(n) || n < 0) {
      toast.error("Stock must be a whole number, 0 or more");
      setValue(String(product.stock));
      return;
    }
    if (n === product.stock) return;

    setBusy(true);
    const ok = await onCommit(product, { stock: n });
    if (!ok) setValue(String(product.stock));
    setBusy(false);
  };

  return (
    <input
      className={`stock-input ${product.stock === 0 ? "is-zero" : product.stock <= LOW_STOCK ? "is-low" : ""}`}
      type="number"
      min="0"
      step="1"
      value={value}
      disabled={busy}
      onChange={(e) => setValue(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      aria-label={`Stock for ${product.name}`}
    />
  );
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [stockFilter, setStockFilter] = useState("all");

  const [editing, setEditing] = useState(null); // null | "new" | product object

  useEffect(() => {
    api
      .get("/products/mine")
      .then(({ data }) => setProducts(data.products))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Used by the stock input and the visibility toggle. Returns true on success.
  const patchProduct = async (product, patch) => {
    try {
      const { data } = await api.put(`/products/${product._id}`, patch);
      setProducts((prev) => prev.map((p) => (p._id === product._id ? data.product : p)));
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    }
  };

  const toggleVisible = async (product) => {
    const ok = await patchProduct(product, { isAvailable: !product.isAvailable });
    if (ok) toast.success(product.isAvailable ? "Hidden from customers" : "Now visible to customers");
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? Past orders keep their details.`)) return;
    try {
      await api.delete(`/products/${product._id}`);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      toast.success("Product deleted");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSaved = (saved, isNew) => {
    setProducts((prev) =>
      isNew ? [saved, ...prev] : prev.map((p) => (p._id === saved._id ? saved : p))
    );
    setEditing(null);
    toast.success(isNew ? "Product added" : "Product updated");
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q)) return false;
      if (category && p.category !== category) return false;
      if (stockFilter === "low" && !(p.stock > 0 && p.stock <= LOW_STOCK)) return false;
      if (stockFilter === "out" && p.stock !== 0) return false;
      if (stockFilter === "hidden" && p.isAvailable) return false;
      return true;
    });
  }, [products, search, category, stockFilter]);

  if (loading) return <div className="center-screen">Loading products...</div>;

  return (
    <div className="container page">
      <div className="detail-head">
        <div>
          <h1>Manage Products</h1>
          <p className="muted">{products.length} product{products.length === 1 ? "" : "s"} in your store</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing("new")}>+ Add product</button>
      </div>

      {error && <div className="form-error">{error}</div>}

      <div className="filters">
        <input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
          <option value="all">All stock levels</option>
          <option value="low">Low stock (1 to {LOW_STOCK})</option>
          <option value="out">Out of stock</option>
          <option value="hidden">Hidden from customers</option>
        </select>
      </div>

      {products.length === 0 ? (
        <div className="card empty">
          <p>You haven't added any products yet.</p>
          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setEditing("new")}>
            Add your first product
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card empty">No products match these filters.</div>
      ) : (
        <div className="card prod-table">
          <div className="prod-row prod-head">
            <span>Product</span>
            <span>Price</span>
            <span>Stock</span>
            <span>Visible</span>
            <span />
          </div>

          {filtered.map((p) => (
            <div className={`prod-row ${!p.isAvailable ? "is-hidden" : ""}`} key={p._id}>
              <div className="prod-name">
                <strong>{p.name}</strong>
                <span className="muted">{p.category}</span>
              </div>
              <div>
                {formatPrice(p.price)} <span className="muted">/ {p.unit}</span>
              </div>
              <div className="prod-stock">
                <StockInput product={p} onCommit={patchProduct} />
                <span className="muted">{p.unit}</span>
              </div>
              <div>
                <input
                  type="checkbox"
                  className="toggle"
                  checked={p.isAvailable}
                  onChange={() => toggleVisible(p)}
                  aria-label={`Show ${p.name} to customers`}
                />
              </div>
              <div className="prod-actions">
                <button className="btn btn-outline btn-sm" onClick={() => setEditing(p)}>Edit</button>
                <button className="link-btn" onClick={() => handleDelete(p)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <Modal title={editing === "new" ? "Add product" : "Edit product"} onClose={() => setEditing(null)}>
          <ProductForm
            product={editing === "new" ? null : editing}
            onSaved={handleSaved}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </div>
  );
}
