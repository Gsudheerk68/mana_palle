import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../api";
import { useAuth } from "../../context/AuthContext";

const emptyForm = { name: "", description: "", village: "", address: "", phone: "", isOpen: true };

export default function StoreProfile() {
  const { setStore } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/stores/mine")
      .then(({ data }) => {
        const s = data.store;
        setForm({
          name: s.name || "",
          description: s.description || "",
          village: s.village || "",
          address: s.address || "",
          phone: s.phone || "",
          isOpen: s.isOpen,
        });
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.village.trim() || !form.address.trim()) {
      return setError("Store name, village and address are required");
    }
    if (form.phone && !/^\d{10}$/.test(form.phone)) {
      return setError("Enter a valid 10-digit phone number");
    }

    setSaving(true);
    try {
      const { data } = await api.put("/stores/mine", form);
      setStore(data.store);
      toast.success("Store details saved");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="center-screen">Loading...</div>;

  return (
    <div className="container auth-wrap">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Store profile</h1>
        <p className="muted">This is what villagers see when they browse stores.</p>

        {error && <div className="form-error">{error}</div>}

        <div className="field">
          <label htmlFor="name">Store name</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} required />
        </div>

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={2} value={form.description} onChange={handleChange} />
        </div>

        <div className="row">
          <div className="field">
            <label htmlFor="village">Village / town</label>
            <input id="village" name="village" value={form.village} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="phone">Store phone</label>
            <input id="phone" name="phone" inputMode="numeric" maxLength={10} value={form.phone} onChange={handleChange} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="address">Address</label>
          <textarea id="address" name="address" rows={2} value={form.address} onChange={handleChange} required />
        </div>

        <label className="check" style={{ marginBottom: 16 }}>
          <input type="checkbox" name="isOpen" checked={form.isOpen} onChange={handleChange} />
          Store is open for orders
        </label>

        <button className="btn btn-primary btn-block" disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
}
