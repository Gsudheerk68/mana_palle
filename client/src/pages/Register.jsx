import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api";

const initialForm = {
  name: "", email: "", phone: "", password: "",
  village: "", address: "",
  storeName: "", storeDescription: "", storeVillage: "", storeAddress: "",
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState(() =>
    new URLSearchParams(window.location.search).get("role") === "store" ? "store" : "customer"
  );
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const isStore = role === "store";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 6) return setError("Password must be at least 6 characters");
    if (!/^\d{10}$/.test(form.phone)) return setError("Enter a valid 10-digit phone number");
    if (!isStore && (!form.village || !form.address)) {
      return setError("Village and address are needed so stores know where to deliver");
    }

    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      password: form.password,
      role,
    };
    if (isStore) {
      payload.storeName = form.storeName;
      payload.storeDescription = form.storeDescription;
      payload.storeVillage = form.storeVillage;
      payload.storeAddress = form.storeAddress;
    } else {
      payload.village = form.village;
      payload.address = form.address;
    }

    setSubmitting(true);
    try {
      const user = await register(payload);
      toast.success("Account created!");
      navigate(user.role === "store" ? "/store/dashboard" : "/stores", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-wrap">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Create account</h1>
        <p className="muted">Join as a villager to order, or as a store to sell.</p>

        <div className="role-toggle">
          <button type="button" className={!isStore ? "active" : ""} onClick={() => setRole("customer")}>
            🏡 I'm a villager
          </button>
          <button type="button" className={isStore ? "active" : ""} onClick={() => setRole("store")}>
            🏪 I own a store
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="field">
          <label htmlFor="name">Full name</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} required />
        </div>

        <div className="row">
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input id="phone" name="phone" inputMode="numeric" maxLength={10} value={form.phone} onChange={handleChange} required />
          </div>
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange} required autoComplete="new-password" />
        </div>

        {!isStore ? (
          <>
            <div className="section-title">Delivery details</div>
            <div className="field">
              <label htmlFor="village">Village</label>
              <input id="village" name="village" value={form.village} onChange={handleChange} />
            </div>
            <div className="field">
              <label htmlFor="address">Address / landmark</label>
              <textarea id="address" name="address" rows={2} value={form.address} onChange={handleChange} />
            </div>
          </>
        ) : (
          <>
            <div className="section-title">Store details</div>
            <div className="field">
              <label htmlFor="storeName">Store name</label>
              <input id="storeName" name="storeName" value={form.storeName} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="storeDescription">Description (optional)</label>
              <input id="storeDescription" name="storeDescription" value={form.storeDescription} onChange={handleChange} />
            </div>
            <div className="field">
              <label htmlFor="storeVillage">Village / town</label>
              <input id="storeVillage" name="storeVillage" value={form.storeVillage} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="storeAddress">Store address</label>
              <textarea id="storeAddress" name="storeAddress" rows={2} value={form.storeAddress} onChange={handleChange} required />
            </div>
          </>
        )}

        <button className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? "Creating account..." : "Sign up"}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
