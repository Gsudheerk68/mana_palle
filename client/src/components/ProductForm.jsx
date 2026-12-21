import { useState } from "react";
import api, { getErrorMessage } from "../api";
import { CATEGORIES } from "../utils/format";

// Must match the unit list in the backend Product model
const UNITS = ["kg", "g", "litre", "ml", "packet", "piece", "dozen"];

export default function ProductForm({ product, onSaved, onCancel }) {
  const isEdit = Boolean(product);

  const [form, setForm] = useState({
    name: product?.name || "",
    description: product?.description || "",
    category: product?.category || "Other",
    price: product?.price ?? "",
    unit: product?.unit || "kg",
    stock: product?.stock ?? "",
    image: product?.image || "",
    isAvailable: product?.isAvailable ?? true,
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!form.name.trim()) return setError("Product name is required");
    if (form.price === "" || Number.isNaN(price) || price < 0) {
      return setError("Enter a valid price (0 or more)");
    }
    if (form.stock === "" || !Number.isInteger(stock) || stock < 0) {
      return setError("Stock must be a whole number, 0 or more");
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      price,
      unit: form.unit,
      stock,
      image: form.image.trim(),
    };
    if (isEdit) payload.isAvailable = form.isAvailable;

    setSaving(true);
    try {
      const { data } = isEdit
        ? await api.put(`/products/${product._id}`, payload)
        : await api.post("/products", payload);
      onSaved(data.product, !isEdit);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="form-error">{error}</div>}

      <div className="field">
        <label htmlFor="pf-name">Product name</label>
        <input id="pf-name" name="name" value={form.name} onChange={handleChange} required autoFocus />
      </div>

      <div className="field">
        <label htmlFor="pf-desc">Description (optional)</label>
        <textarea id="pf-desc" name="description" rows={2} value={form.description} onChange={handleChange} />
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="pf-category">Category</label>
          <select id="pf-category" name="category" value={form.category} onChange={handleChange}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="pf-unit">Sold per</label>
          <select id="pf-unit" name="unit" value={form.unit} onChange={handleChange}>
            {UNITS.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="pf-price">Price (₹)</label>
          <input id="pf-price" name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} required />
        </div>
        <div className="field">
          <label htmlFor="pf-stock">Stock quantity</label>
          <input id="pf-stock" name="stock" type="number" min="0" step="1" value={form.stock} onChange={handleChange} required />
        </div>
      </div>

      <div className="field">
        <label htmlFor="pf-image">Image URL (optional)</label>
        <input id="pf-image" name="image" value={form.image} onChange={handleChange} placeholder="https://..." />
      </div>

      {isEdit && (
        <label className="check" style={{ marginBottom: 14 }}>
          <input type="checkbox" name="isAvailable" checked={form.isAvailable} onChange={handleChange} />
          Visible to customers
        </label>
      )}

      <div className="modal-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : isEdit ? "Save changes" : "Add product"}
        </button>
      </div>
    </form>
  );
}
