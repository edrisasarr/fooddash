import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const STEPS = [
  { key: "placed", title: "Order placed", text: "We have received your order" },
  { key: "preparing", title: "Preparing", text: "Your food is being cooked" },
  { key: "on_the_way", title: "On the way", text: "Your order is heading to you" },
  { key: "delivered", title: "Delivered", text: "Enjoy your meal" },
];

export default function OrderDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let active = true;

    const load = () =>
      api
        .get("/orders/" + id)
        .then((res) => {
          if (active) {
            setOrder(res.data);
            setError("");
          }
        })
        .catch((err) => {
          if (active) setError(err.response?.data?.message || "Could not load this order");
        })
        .finally(() => {
          if (active) setLoading(false);
        });

    load();
    const timer = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [id, user]);

  if (!user) {
    return (
      <div className="container" style={{ padding: "64px 24px", minHeight: 360 }}>
        <h1 style={{ fontSize: 36 }}>Please log in</h1>
        <p style={{ color: "var(--muted)", margin: "12px 0 24px" }}>
          Log in to track your order.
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

  if (loading) {
    return (
      <div className="container" style={{ padding: "64px 24px", minHeight: 360 }}>
        <p>Loading your order...</p>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="container" style={{ padding: "64px 24px", minHeight: 360 }}>
        <p style={{ color: "var(--accent)" }}>{error}</p>
        <Link to="/orders" style={{ color: "var(--accent)", fontWeight: 600 }}>
          Back to my orders
        </Link>
      </div>
    );
  }

  const current = STEPS.findIndex((s) => s.key === order.status);
  const cancelled = order.status === "cancelled";

  return (
    <div className="container" style={{ padding: "48px 24px" }}>
      <h1 style={{ fontSize: 36 }}>Order #{order._id.slice(-6).toUpperCase()}</h1>
      <p style={{ color: "var(--muted)", margin: "8px 0 28px" }}>
        Thank you for your order. This page updates by itself.
      </p>

      <div style={{ display: "flex", gap: 32, flexWrap: "wrap", alignItems: "flex-start" }}>
        <section
          className="card"
          style={{ flex: "1 1 380px", padding: 28, display: "flex", flexDirection: "column", gap: 22 }}
        >
          <h2 style={{ fontSize: 20 }}>Status</h2>

          {cancelled ? (
            <p style={{ color: "var(--accent)", fontWeight: 600 }}>
              This order was cancelled.
            </p>
          ) : (
            STEPS.map((s, i) => {
              const done = i < current || order.status === "delivered";
              const active = i === current && order.status !== "delivered";
              return (
                <div key={s.key} style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <span
                    aria-hidden="true"
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      flex: "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontSize: 14,
                      background: done ? "var(--green)" : active ? "var(--gold)" : "transparent",
                      border: done || active ? "none" : "2px solid #cdbfb0",
                      boxShadow: active ? "0 0 0 6px #f7e3bc" : "none",
                    }}
                  >
                    {done ? "✓" : ""}
                  </span>
                  <div>
                    <strong style={{ color: done || active ? "var(--ink)" : "var(--muted)" }}>
                      {s.title}
                    </strong>
                    <div style={{ fontSize: 13, color: "var(--muted)" }}>{s.text}</div>
                  </div>
                </div>
              );
            })
          )}
        </section>

        <div style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: 24 }}>
          <section className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 10 }}>
            <h2 style={{ fontSize: 20 }}>Order details</h2>
            {order.items.map((i, idx) => (
              <div key={idx} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <span>
                  {i.quantity} × {i.name}
                </span>
                <span>₹ {i.price * i.quantity}</span>
              </div>
            ))}
            <hr style={{ border: 0, borderTop: "1px solid var(--line)", width: "100%" }} />
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Delivery</span>
              <span>₹ {order.deliveryFee}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18 }}>
              <strong>Total</strong>
              <strong>₹ {order.total}</strong>
            </div>
            <div style={{ color: "var(--muted)", fontSize: 14 }}>
              Payment: {order.paymentMethod === "cod" ? "Cash on delivery" : "Online"}
            </div>
          </section>

          <section className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 20, marginBottom: 10 }}>Delivery address</h2>
            <div style={{ color: "var(--muted)", lineHeight: 1.6 }}>
              {order.address.name}
              <br />
              {order.address.street}, {order.address.city} {order.address.pin}
              <br />
              Phone: {order.address.phone}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}