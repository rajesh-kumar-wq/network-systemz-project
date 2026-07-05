import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api/client.js";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const role = searchParams.get("role") === "vendor" ? "vendor" : "customer";

  const [step, setStep] = useState("email"); // "email" -> "reset" -> "done"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const sendOtp = async (event) => {
    event.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const data = await api.requestPasswordOtp(email.trim());
      setInfo(data.detail || "OTP sent to your email.");
      setStep("reset");
    } catch (err) {
      setError(err.message || "Could not send OTP");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const data = await api.requestPasswordOtp(email.trim());
      setInfo(data.detail || "OTP resent to your email.");
    } catch (err) {
      setError(err.message || "Could not resend OTP");
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async (event) => {
    event.preventDefault();
    setError("");
    setInfo("");
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await api.resetPasswordWithOtp({ email: email.trim(), otp: otp.trim(), new_password: newPassword });
      setStep("done");
    } catch (err) {
      setError(err.message || "Could not reset password");
    } finally {
      setLoading(false);
    }
  };

  const loginPath = role === "vendor" ? "/vendor/login" : "/login";

  return (
    <section className="auth-page">
      <Link to="/" className="auth-back">← Back Home</Link>
      <div className="auth-orb auth-orb--one" />
      <div className="auth-orb auth-orb--two" />

      <div className="auth-card reveal-scale">
        <Link to="/" className="auth-logo">Fandom<span>Fits</span></Link>

        {step === "email" && (
          <form className="auth-form" onSubmit={sendOtp}>
            <p className="vendor-login-note">
              Enter the email linked to your {role === "vendor" ? "vendor" : "account"} login. We'll send a 6-digit OTP to reset your password.
            </p>
            <label>
              Email
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@example.com" required />
            </label>
            {error && <div className="form-error">{error}</div>}
            <button type="submit" className="btn btn--primary" disabled={loading}>{loading ? "Sending..." : "Send OTP"}</button>
            <p><Link to={loginPath}>Back to login</Link></p>
          </form>
        )}

        {step === "reset" && (
          <form className="auth-form" onSubmit={submitReset}>
            {info && <div className="form-success">{info}</div>}
            <label>
              OTP
              <input value={otp} onChange={(e) => setOtp(e.target.value)} type="text" inputMode="numeric" maxLength="6" placeholder="6-digit OTP" required />
            </label>
            <label>
              New Password
              <input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} type="password" placeholder="••••••••" required minLength="6" />
            </label>
            <label>
              Confirm New Password
              <input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type="password" placeholder="••••••••" required minLength="6" />
            </label>
            {error && <div className="form-error">{error}</div>}
            <button type="submit" className="btn btn--primary" disabled={loading}>{loading ? "Please wait..." : "Reset Password"}</button>
            <p>
              Didn't get the OTP? <button type="button" onClick={resendOtp} disabled={loading}>Resend OTP</button>
            </p>
            <p><Link to={loginPath}>Back to login</Link></p>
          </form>
        )}

        {step === "done" && (
          <div className="auth-form">
            <div className="form-success">Password reset successful. You can now login with your new password.</div>
            <button type="button" className="btn btn--primary" onClick={() => navigate(loginPath, { replace: true })}>Go to Login</button>
          </div>
        )}
      </div>
    </section>
  );
}
