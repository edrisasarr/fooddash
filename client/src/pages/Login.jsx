import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const field = {
  width: "100%",
  minHeight: 44,
  padding: "0 14px",
  border: "1px solid #cdbfb0",
  borderRadius: 10,
  background: "#fff",
  font: "400 15px Inter, sans-serif",
};

const label = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
  font: "600 13px Inter, sans-serif",
  color: "var(--muted)",
};

export default function Login() {
  const { user, login, signup, logout } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await signup(name, email, password);
      }
      navigate("/menu");
    } catch (err) {
      setError(err.response?.data?.message || "Could not reach the server");
    } finally {
      setBusy(false);
    }
  };

  if (user) {
    return (
      <div className="container" style={{ padding: "64px 24px", minHeight: 360 }}>
        <h1 style={{ fontSize: 36 }}>You are logged in</h1>
        <p style={{ color: "var(--muted)", margin: "12px 0 24px" }}>
          Signed in as <strong>{user.name}</strong> ({user.email})
        </p>
        <button className="btn" onClick={logout}>
          Log out
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", minHeight: 560 }}>
      <section
        style={{
          flex: "1 1 400px",
          background: "var(--accent)",
          color: "#fff",
          padding: 64,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 16,
        }}
      >
        <h1 style={{ fontSize: 44, lineHeight: 1.1, color: "#fff" }}>
          Hungry? Let's get you fed.
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.6, maxWidth: 420, margin: 0 }}>
          Log in to order your favourites, save addresses and track every
          delivery.
        </p>
      </section>

      <section
        style={{
          flex: "1 1 400px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 32,
        }}
      >
        <form
          onSubmit={submit}
          className="card"
          style={{
            width: 400,
            maxWidth: "100%",
            padding: 32,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className={mode === "login" ? "btn" : "btn btn-outline"}
              style={{ flex: 1 }}
              onClick={() => setMode("login")}
            >
              Log in
            </button>
            <button
              type="button"
              className={mode === "signup" ? "btn" : "btn btn-outline"}
              style={{ flex: 1 }}
              onClick={() => setMode("signup")}
            >
              Sign up
            </button>
          </div>

          {mode === "signup" && (
            <label style={label}>
              Name
              <input
                style={field}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
          )}

          <label style={label}>
            Email
            <input
              style={field}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label style={label}>
            Password
            <input
              style={field}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
              required
            />
          </label>

          {error && (
            <p role="alert" style={{ margin: 0, color: "var(--accent)", fontSize: 14 }}>
              {error}
            </p>
          )}

          <button className="btn" type="submit" disabled={busy} style={{ minHeight: 48 }}>
            {busy ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>
      </section>
    </div>
  );
}