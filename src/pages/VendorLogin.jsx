import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client.js";

export default function VendorLogin({ saveAuth }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login(form);
      if (data.user?.role !== "vendor") {
        throw new Error("This login is only for approved vendors.");
      }
      saveAuth(data);
      navigate("/vendor/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Vendor login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <Link to="/" className="auth-back">← Back Home</Link>
      <div className="auth-orb auth-orb--one" />
      <div className="auth-orb auth-orb--two" />

      <div className="auth-card reveal-scale">
        <Link to="/" className="auth-logo">Vendor<span>Login</span></Link>
        <p className="vendor-login-note">Use the email and password sent by admin after your vendor request is approved.</p>
        <form className="auth-form" onSubmit={submit}>
          <label>
            Vendor Email
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" placeholder="vendor@example.com" required />
          </label>
          <label>
            Password
            <input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" placeholder="••••••••" required />
          </label>
          <p className="auth-forgot-link"><Link to="/forgot-password?role=vendor">Forgot password?</Link></p>
          {error && <div className="form-error">{error}</div>}
          <button type="submit" className="btn btn--primary" disabled={loading}>{loading ? "Please wait..." : "Vendor Sign In"}</button>
          <p>Need vendor access? <Link to="/contact">Apply from contact page</Link></p>
        </form>
      </div>
    </section>
  );
}
