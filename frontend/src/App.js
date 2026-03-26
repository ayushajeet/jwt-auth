import React, { useState, useEffect } from "react";
import API from "./api";
import "./App.css";

// ─── Auth Page ───────────────────────────────────────────────────────────────
function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess(""); setLoading(true);
    try {
      if (mode === "register") {
        await API.post("/auth/register", form);
        setSuccess("Account created! Please log in.");
        setMode("login");
        setForm({ name: "", email: "", password: "" });
      } else {
        const { data } = await API.post("/auth/login", { email: form.email, password: form.password });
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);
        localStorage.setItem("user", JSON.stringify(data.user));
        onLogin(data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="card">
        <div className="card-header">
          <div className="logo">🔐</div>
          <h1>{mode === "login" ? "Welcome back" : "Create account"}</h1>
          <p>{mode === "login" ? "Sign in to your account" : "Join us today"}</p>
        </div>

        <div className="tabs">
          <button className={mode === "login" ? "tab active" : "tab"} onClick={() => { setMode("login"); setError(""); setSuccess(""); }}>Login</button>
          <button className={mode === "register" ? "tab active" : "tab"} onClick={() => { setMode("register"); setError(""); setSuccess(""); }}>Register</button>
        </div>

        {error && <div className="alert error">{error}</div>}
        {success && <div className="alert success">{success}</div>}

        <form onSubmit={submit}>
          {mode === "register" && (
            <div className="field">
              <label>Full Name</label>
              <input name="name" placeholder="John Doe" value={form.name} onChange={handle} required />
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handle} required />
          </div>
          <div className="field">
            <label>Password</label>
            <input name="password" type="password" placeholder="••••••••" value={form.password} onChange={handle} required />
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? <span className="spinner" /> : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
function Dashboard({ user, onLogout }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("/dashboard")
      .then((r) => setData(r.data))
      .catch(() => setError("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  const logout = async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    try { await API.post("/auth/logout", { refreshToken }); } catch {}
    localStorage.clear();
    onLogout();
  };

  return (
    <div className="page">
      <div className="dashboard">
        <header className="dash-header">
          <div>
            <div className="logo">🔐</div>
            <h1>JWT Auth</h1>
          </div>
          <div className="user-info">
            <div className="avatar">{user.name[0].toUpperCase()}</div>
            <span>{user.name}</span>
            <button className="btn-logout" onClick={logout}>Logout</button>
          </div>
        </header>

        {loading && <div className="center"><span className="spinner big" /></div>}
        {error && <div className="alert error">{error}</div>}

        {data && (
          <>
            <div className="welcome-banner">
              <h2>{data.message}</h2>
              <p>You are successfully authenticated via JWT.</p>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">👤</div>
                <div className="stat-label">User ID</div>
                <div className="stat-value mono">{data.user.id}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📧</div>
                <div className="stat-label">Email</div>
                <div className="stat-value">{data.user.email}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⏱️</div>
                <div className="stat-label">Login Time</div>
                <div className="stat-value">{data.stats.loginTime}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🔑</div>
                <div className="stat-label">Token Expiry</div>
                <div className="stat-value">{data.stats.tokenExpiry}</div>
              </div>
            </div>

            <div className="token-section">
              <h3>Your Access Token</h3>
              <p className="token-hint">This is stored in localStorage and sent as a Bearer token on every request.</p>
              <div className="token-box mono">{localStorage.getItem("accessToken")}</div>
            </div>

            <div className="flow-section">
              <h3>How it works</h3>
              <div className="flow">
                {["Register / Login", "Get Access Token (15m) + Refresh Token (7d)", "Send Bearer Token with requests", "Auto-refresh on expiry", "Logout invalidates refresh token"].map((step, i) => (
                  <div key={i} className="flow-step">
                    <div className="step-num">{i + 1}</div>
                    <div>{step}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
  });

  if (user) return <Dashboard user={user} onLogout={() => setUser(null)} />;
  return <AuthPage onLogin={setUser} />;
}
