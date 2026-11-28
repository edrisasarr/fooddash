import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const STATUSES = [
  { value: "placed", label: "Placed" },
  { value: "preparing", label: "Preparing" },
  { value: "on_the_way", label: "On the way" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const tile = {
  background: "#fff",
  border: "1px solid var(--line)",
  borderRadius: 16,
  padding: 18,
};

export default function Admin() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const isAdmin = user && user.role === "admin";

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;

    const load = () =>
      api
        .get("/orders")
        .then((res) => {
          if (active) {
            setOrders(res.data);
            setError("");
          }
        })
        .catch((err) => {
          if (active) setError(err.response?.data?.message || "Could not load orders");
        })
        .finally(() => {
          if (active) setLoading(false);
        });

    load();
    const timer = setInterval(load, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [isAdmin]);

  const changeStatus = async (id, status) => {
    setError("");
    try {
      const res = await api.put("/orders/" + id + "/status", { status });
      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, status: res.data.status } : o))
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not update the status");
    }
  };

  if (!user) {
    return (
      <div className="container" style={{ padding: "64px 24px", minHeight: 360 }}>
        <h1 style={{ fontSize: 36 }}>Admin login required</h1>
        <p style={{ color: "var(--muted)", margin: "12px 0 24px" }}>
          Log in with an admin account to manage orders.
        </p>
        <Link
          to="/login"
          className="btn"
          style={{ display: "inline-flex", alignItems: "center", color: "#fff" }}
        >
          Log in
        </Link>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container" style={{ padding: "64px 24px", minHeight: 360 }}>
        <h1 style={{ fontSize: 36 }}>Admins only</h1>
        <p style={{ color: "var(--muted)", margin: "12px 0 24px" }}>
          Your account does not have access to this page. If you just became an
          admin, log out and log in again.
        </p>
      </div>
    );
  }

  const count = (s) => orders.filter((o) => o.status === s).length;
  const revenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const shown = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="container" style={{ padding: "48px 24px", minHeight: 500 }}>
           <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 24,
        }}
      >
        <h1 style={{ fontSize: 36 }}>Admin dashboard</h1>
        <Link
          to="/admin/menu"
          className="btn"
          style={{ display: "inline-flex", alignItems: "center", color: "#fff" }}
        >
          Manage menu items
        </Link>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: 16,
          marginBottom: 28,
        }}
      >
        <div style={tile}>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>New orders</span>
          <div className="h" style={{ fontSize: 30, fontFamily: "'Space Grotesk', sans-serif" }}>
            {count("placed")}
          </div>
        </div>
        <div style={tile}>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>In kitchen</span>
          <div style={{ fontSize: 30, fontFamily: "'Space Grotesk', sans-serif" }}>
            {count("preparing")}
          </div>
        </div>
        <div style={tile}>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>Out for delivery</span>
          <div style={{ fontSize: 30, fontFamily: "'Space Grotesk', sans-serif" }}>
            {count("on_the_way")}
          </div>
        </div>
        <div style={tile}>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>Delivered</span>
          <div style={{ fontSize: 30, fontFamily: "'Space Grotesk', sans-serif" }}>
            {count("delivered")}
          </div>
        </div>
        <div style={tile}>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>Total revenue</span>
          <div style={{ fontSize: 30, fontFamily: "'Space Grotesk', sans-serif" }}>
            ₹ {revenue}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
        <button
          className={filter === "all" ? "btn" : "btn btn-outline"}
          style={filter === "all" ? { background: "var(--ink)" } : {}}
          onClick={() => setFilter("all")}
        >
          All
        </button>
        {STATUSES.map((s) => (
          <button
            key={s.value}
            className={filter === s.value ? "btn" : "btn btn-outline"}
            style={filter === s.value ? { background: "var(--ink)" } : {}}
            onClick={() => setFilter(s.value)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {loading && <p>Loading orders...</p>}
      {error && (
        <p role="alert" style={{ color: "var(--accent)" }}>
          {error}
        </p>
      )}
      {!loading && !error && shown.length === 0 && (
        <p style={{ color: "var(--muted)" }}>No orders here yet.</p>
      )}

      {shown.length > 0 && (
        <div className="card" style={{ overflowX: "auto", padding: "8px 20px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, minWidth: 640 }}>
            <thead>
              <tr style={{ textAlign: "left", color: "var(--muted)" }}>
                <th style={{ padding: "14px 8px" }}>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((o) => (
                <tr key={o._id} style={{ borderTop: "1px solid var(--line)" }}>
                  <td style={{ padding: "12px 8px" }}>
                    <Link
                      to={"/orders/" + o._id}
                      style={{ fontWeight: 700, color: "var(--accent)" }}
                    >
                      #{o._id.slice(-6).toUpperCase()}
                    </Link>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>
                      {new Date(o.createdAt).toLocaleString()}
                    </div>
                  </td>
                  <td>{o.address?.name || o.user?.name}</td>
                  <td>
                    {o.items.map((i) => i.quantity + " × " + i.name).join(", ")}
                  </td>
                  <td>₹ {o.total}</td>
                  <td>
                    <select
                      aria-label={"Status for order " + o._id.slice(-6)}
                      value={o.status}
                      onChange={(e) => changeStatus(o._id, e.target.value)}
                      style={{
                        minHeight: 40,
                        padding: "0 10px",
                        border: "1px solid #cdbfb0",
                        borderRadius: 10,
                        background: "#fff",
                        font: "400 14px Inter, sans-serif",
                      }}
                    >
                      {STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}