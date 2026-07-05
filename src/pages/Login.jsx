import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client.js";

export default function Login({ saveAuth }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });

  const update = (field, value) => setForm((data) => ({ ...data, [field]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = mode === "signup"
        ? { full_name: form.fullName, email: form.email, username: form.email.split("@")[0], password: form.password }
        : { email: form.email, password: form.password };
      const data = mode === "signup" ? await api.register(payload) : await api.login(payload);
      saveAuth(data);
      navigate("/checkout", { replace: true });
    } catch (err) {
      setError(err.message || "Authentication failed");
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
        <Link to="/" className="auth-logo">Fandom<span>Fits</span></Link>
        <div className="auth-tabs">
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Login</button>
          <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>New Account</button>
        </div>

        <form className="auth-form" onSubmit={submit}>
          {mode === "signup" && (
            <label>
              Full Name
              <input value={form.fullName} onChange={(event) => update("fullName", event.target.value)} type="text" placeholder="Peter Parker" required />
            </label>
          )}
          <label>
            Email
            <input value={form.email} onChange={(event) => update("email", event.target.value)} type="email" placeholder="hero@fandom.com" required />
          </label>
          <label>
            Password
            <input value={form.password} onChange={(event) => update("password", event.target.value)} type="password" placeholder="••••••••" required minLength="6" />
          </label>
          {mode === "login" && (
            <p className="auth-forgot-link"><Link to="/forgot-password">Forgot password?</Link></p>
          )}
          {error && <div className="form-error">{error}</div>}
          <button type="submit" className="btn btn--primary" disabled={loading}>{loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}</button>
          <p>
            {mode === "login" ? "Don't have an account?" : "Already a member?"} {" "}
            <button type="button" onClick={() => setMode(mode === "login" ? "signup" : "login")}>{mode === "login" ? "Sign up" : "Log in"}</button>
          </p>
        </form>
      </div>
    </section>
  );
}
