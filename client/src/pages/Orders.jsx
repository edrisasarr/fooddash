import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const LABELS = {
  placed: "Placed",
  preparing: "Preparing",
  on_the_way: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const COLORS = {
  placed: "#E9A23B",
  preparing: "#E9A23B",
  on_the_way: "#6FA8C7",
  delivered: "#2F6B4F",
  cancelled: "#C73B24",
};

const DARK_TEXT = ["placed", "preparing", "on_the_way"];

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    api
      .get("/orders/my")
      .then((res) => setOrders(res.data))
      .catch(() => setError("Could not load your orders"))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="container" style={{ padding: "64px 24px", minHeight: 360 }}>
        <h1 style={{ fontSize: 36 }}>Please log in</h1>
        <p style={{ color: "var(--muted)", margin: "12px 0 24px" }}>
          Log in to see your orders.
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

  return (
    <div className="container" style={{ padding: "48px 24px", minHeight: 400 }}>
      <h1 style={{ fontSize: 36, marginBottom: 24 }}>My orders</h1>

      {loading && <p>Loading your orders...</p>}
      {error && <p style={{ color: "var(--accent)" }}>{error}</p>}
      {!loading && !error && orders.length === 0 && (
        <p style={{ color: "var(--muted)" }}>
          You have not placed any orders yet.{" "}
          <Link to="/menu" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Browse the menu
          </Link>
        </p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {orders.map((o) => (
          <Link
            key={o._id}
            to={"/orders/" + o._id}
            className="card"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              flexWrap: "wrap",
              padding: 20,
            }}
          >
            <div style={{ flex: "1 1 220px" }}>
              <strong>Order #{o._id.slice(-6).toUpperCase()}</strong>
              <div style={{ color: "var(--muted)", fontSize: 14, marginTop: 4 }}>
                {new Date(o.createdAt).toLocaleString()} · {o.items.length} item
                {o.items.length > 1 ? "s" : ""}
              </div>
            </div>
            <strong>₹ {o.total}</strong>
            <span
              style={{
                background: COLORS[o.status],
                color: DARK_TEXT.includes(o.status) ? "var(--ink)" : "#fff",
                padding: "6px 14px",
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {LABELS[o.status]}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}