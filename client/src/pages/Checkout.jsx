import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const DELIVERY_FEE = 30;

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

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user ? user.name : "",
    phone: "",
    street: "",
    city: "",
    pin: "",
  });
  const [payment, setPayment] = useState("cod");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  if (!user) {
    return (
      <div className="container" style={{ padding: "64px 24px", minHeight: 360 }}>
        <h1 style={{ fontSize: 36 }}>Please log in to check out</h1>
        <p style={{ color: "var(--muted)", margin: "12px 0 24px" }}>
          You need an account to place an order.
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

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: "64px 24px", minHeight: 360 }}>
        <h1 style={{ fontSize: 36 }}>Your cart is empty</h1>
        <p style={{ color: "var(--muted)", margin: "12px 0 24px" }}>
          Add some dishes before checking out.
        </p>
        <Link
          to="/menu"
          className="btn"
          style={{ display: "inline-flex", alignItems: "center", color: "#fff" }}
        >
          Browse the menu
        </Link>
      </div>
    );
  }

  const placeOrder = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api.post("/orders", {
        items: items.map((i) => ({ menuItem: i._id, quantity: i.quantity })),
        address: form,
        paymentMethod: payment,
      });
      clear();
      navigate("/orders/" + res.data._id);
    } catch (err) {
      setError(err.response?.data?.message || "Could not place the order");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container" style={{ padding: "48px 24px" }}>
      <h1 style={{ fontSize: 36, marginBottom: 24 }}>Checkout</h1>

      <form
        onSubmit={placeOrder}
        style={{ display: "flex", gap: 32, flexWrap: "wrap", alignItems: "flex-start" }}
      >
        <div style={{ flex: "1 1 480px", display: "flex", flexDirection: "column", gap: 24 }}>
          <section className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 style={{ fontSize: 20 }}>Delivery address</h2>
            <label style={label}>
              Full name
              <input style={field} value={form.name} onChange={set("name")} required />
            </label>
            <label style={label}>
              Phone
              <input style={field} value={form.phone} onChange={set("phone")} required />
            </label>
            <label style={label}>
              Address
              <input
                style={field}
                value={form.street}
                onChange={set("street")}
                placeholder="House no, street, area"
                required
              />
            </label>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <label style={{ ...label, flex: "1 1 160px" }}>
                City
                <input style={field} value={form.city} onChange={set("city")} required />
              </label>
              <label style={{ ...label, flex: "1 1 160px" }}>
                PIN code
                <input style={field} value={form.pin} onChange={set("pin")} required />
              </label>
            </div>
          </section>

          <section className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ fontSize: 20 }}>Payment</h2>
            <label
              style={{
                display: "flex",
                gap: 12,
                alignItems: "center",
                padding: 14,
                borderRadius: 12,
                border: payment === "cod" ? "2px solid var(--accent)" : "1px solid #cdbfb0",
              }}
            >
              <input
                type="radio"
                name="payment"
                checked={payment === "cod"}
                onChange={() => setPayment("cod")}
              />
              Cash on delivery
            </label>
            <label
              style={{
                display: "flex",
                gap: 12,
                alignItems: "center",
                padding: 14,
                borderRadius: 12,
                border: payment === "online" ? "2px solid var(--accent)" : "1px solid #cdbfb0",
              }}
            >
              <input
                type="radio"
                name="payment"
                checked={payment === "online"}
                onChange={() => setPayment("online")}
              />
              Pay online (UPI / Card)
            </label>
          </section>
        </div>

        <aside
          className="card"
          style={{ flex: "0 1 360px", padding: 24, display: "flex", flexDirection: "column", gap: 14 }}
        >
          <h2 style={{ fontSize: 22 }}>Order summary</h2>
          {items.map((i) => (
            <div key={i._id} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <span>
                {i.quantity} × {i.name}
              </span>
              <span>₹ {i.price * i.quantity}</span>
            </div>
          ))}
          <hr style={{ border: 0, borderTop: "1px solid var(--line)", width: "100%" }} />
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Delivery</span>
            <span>₹ {DELIVERY_FEE}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20 }}>
            <strong>Total</strong>
            <strong>₹ {subtotal + DELIVERY_FEE}</strong>
          </div>

          {error && (
            <p role="alert" style={{ margin: 0, color: "var(--accent)", fontSize: 14 }}>
              {error}
            </p>
          )}

          <button className="btn" type="submit" disabled={busy} style={{ minHeight: 52, fontSize: 16 }}>
            {busy ? "Placing order..." : "Place order"}
          </button>
        </aside>
      </form>
    </div>
  );
}