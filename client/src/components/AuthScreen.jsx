import { useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import EmailInput from "./EmailInput";

export default function AuthScreen({ initialMode = "login", onBack }) {
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const payload =
        mode === "login"
          ? { email: form.email, password: form.password }
          : form;

      const res = await api.post(endpoint, payload);
      login(res.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setMode((prev) => (prev === "login" ? "register" : "login"));
    setError("");
  };

  return (
    <div className="auth-screen">
      <div className="auth-bg-grid" aria-hidden="true"></div>
      <span className="coin coin-1" aria-hidden="true"></span>
      <span className="coin coin-2" aria-hidden="true"></span>
      <span className="coin coin-3" aria-hidden="true"></span>
      <span className="coin coin-4" aria-hidden="true"></span>
      <span className="coin coin-5" aria-hidden="true"></span>

            <div className="auth-card">
        {onBack && (
          <button type="button" className="auth-back-link" onClick={onBack}>
            ← Back to home
          </button>
        )}
        <h1 className="auth-title">💰 Expense Tracker</h1>
        <p className="auth-subtitle">
          {mode === "login"
            ? "Welcome back! Log in to continue."
            : "Create an account to start tracking."}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === "register" && (
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                name="name"
                placeholder="Your name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
          )}

         <div className="form-group">
            <label>Email</label>
            <EmailInput
              value={form.email}
              onChange={(value) => setForm((prev) => ({ ...prev, email: value }))}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
            />
          </div>

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Log In" : "Create Account"}
          </button>
        </form>

        <p className="auth-toggle">
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
          <button type="button" onClick={toggleMode}>
            {mode === "login" ? "Sign up" : "Log in"}
          </button>
        </p>
      </div>
    </div>
  );
}