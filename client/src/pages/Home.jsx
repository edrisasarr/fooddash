import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const steps = [
  { n: "01", title: "Pick your food", text: "Browse the menu and add your favourite dishes." },
  { n: "02", title: "Checkout securely", text: "Confirm your address and choose how to pay." },
  { n: "03", title: "Track and enjoy", text: "Watch your order status update until it arrives." },
];

const perks = ["Live order tracking", "Fresh and hot", "Easy ordering"];

// The burger photo shown in the red panel (file in client/public/images)
const HERO_PHOTO = "classic-veg-burger";

// Dishes to feature. If one is missing, other dishes fill the gap.
const PICKS = ["Classic Veg Burger", "Mango Lassi", "Chocolate Brownie", "Paneer Tikka Pizza"];

const COLORS = {
  Pizza: "#E9A23B",
  Burgers: "#C9774B",
  Biryani: "#D9A25B",
  "North Indian": "#B5533C",
  Chinese: "#7FA37A",
  Snacks: "#E2B94F",
  Desserts: "#D98B8B",
  Drinks: "#6FA8C7",
};

const FLOW = ["placed", "preparing", "on_the_way", "delivered"];

const STATUS_TEXT = {
  placed: "Order placed",
  preparing: "Preparing",
  on_the_way: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const STATUS_HINT = {
  placed: "We have received your order",
  preparing: "Your food is being cooked",
  on_the_way: "Your order is heading to you",
  delivered: "Enjoy your meal",
  cancelled: "This order was cancelled",
};

// A photo that hides itself if the file is missing
function Photo({ name, color, height, radius = 18 }) {
  return (
    <div style={{ background: color, height, borderRadius: radius, overflow: "hidden" }}>
      <img
        src={"/images/" + name + ".jpg"}
        alt=""
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    </div>
  );
}

// Dish photo with a colour block if there is no photo yet
function DishImage({ item }) {
  const [failed, setFailed] = useState(false);
  const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const src = item.image || "/images/" + slug + ".jpg";

  if (failed) {
    return (
      <div
        style={{
          height: 170,
          background: COLORS[item.category] || "#ccc",
          display: "flex",
          alignItems: "flex-end",
          padding: 12,
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        {item.category}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={item.name}
      onError={() => setFailed(true)}
      style={{ width: "100%", height: 170, objectFit: "cover", display: "block" }}
    />
  );
}

// Burger photo plus the logged-in customer's latest order and its live status
function LiveTracker() {
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!user) {
      setOrder(null);
      setReady(true);
      return;
    }
    let active = true;

    const load = () =>
      api
        .get("/orders/my")
        .then((res) => {
          if (active) setOrder(res.data[0] || null);
        })
        .catch(() => {})
        .finally(() => {
          if (active) setReady(true);
        });

    load();
    const timer = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [user]);

  const card = {
    background: "#fff",
    borderRadius: 18,
    padding: 20,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  };

  let body;

  if (!user) {
    body = (
      <>
        <strong style={{ fontSize: 18 }}>Track your order</strong>
        <span style={{ fontSize: 14, color: "var(--muted)" }}>
          Log in to see your latest order and its live status here.
        </span>
        <Link
          to="/login"
          className="btn"
          style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff" }}
        >
          Log in
        </Link>
      </>
    );
  } else if (!ready) {
    body = <span style={{ color: "var(--muted)" }}>Loading your order...</span>;
  } else if (!order) {
    body = (
      <>
        <strong style={{ fontSize: 18 }}>Track your order</strong>
        <span style={{ fontSize: 14, color: "var(--muted)" }}>
          You have no orders yet. Place one and its status will show up here.
        </span>
        <Link
          to="/menu"
          className="btn"
          style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff" }}
        >
          Browse the menu
        </Link>
      </>
    );
  } else {
    const cancelled = order.status === "cancelled";
    const index = FLOW.indexOf(order.status);
    const percent = cancelled ? 0 : ((index + 1) / FLOW.length) * 100;

    body = (
      <>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontWeight: 600 }}>
          <span>Track your order</span>
          <span style={{ color: cancelled ? "var(--accent)" : "var(--green)" }}>
            {STATUS_TEXT[order.status]}
          </span>
        </div>
        <div style={{ height: 8, borderRadius: 99, background: "var(--line)" }}>
          <div
            style={{
              width: percent + "%",
              height: 8,
              borderRadius: 99,
              background: "var(--green)",
              transition: "width 0.6s ease",
            }}
          />
        </div>
        <span style={{ fontSize: 14, color: "var(--muted)" }}>
          Order #{order._id.slice(-6).toUpperCase()} · {STATUS_HINT[order.status]}
        </span>
        <Link
          to={"/orders/" + order._id}
          style={{ fontWeight: 600, fontSize: 14, color: "var(--accent)" }}
        >
          See every step
        </Link>
      </>
    );
  }

  return (
    <div
      style={{
        width: 400,
        maxWidth: "100%",
        background: "var(--accent)",
        borderRadius: 28,
        padding: 24,
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <Photo name={HERO_PHOTO} color="#C9774B" height={230} />
      <div style={card}>{body}</div>
    </div>
  );
}

export default function Home() {
  const { add } = useCart();
  const [popular, setPopular] = useState([]);

  useEffect(() => {
    api
      .get("/menu")
      .then((res) => {
        const all = res.data;
        const picked = PICKS.map((n) => all.find((d) => d.name === n)).filter(Boolean);
        const rest = all.filter((d) => !picked.includes(d));
        setPopular([...picked, ...rest].slice(0, 4));
      })
      .catch(() => setPopular([]));
  }, []);

  return (
    <>
      <section
        className="container"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 48,
          alignItems: "center",
          padding: "64px 24px",
        }}
      >
        <div style={{ flex: "1 1 460px" }}>
          <span
            style={{
              fontWeight: 600,
              fontSize: 14,
              color: "var(--green)",
              letterSpacing: ".08em",
              textTransform: "uppercase",
            }}
          >
            Hot, fresh, on time
          </span>
          <h1
            style={{
              fontSize: "clamp(36px, 5.5vw, 60px)",
              lineHeight: 1.05,
              margin: "16px 0",
            }}
          >
            Your favourite food, at your door in 30 minutes.
          </h1>
          <p
            style={{
              fontSize: 18,
              lineHeight: 1.6,
              color: "var(--muted)",
              maxWidth: 520,
              margin: 0,
            }}
          >
            Browse the menu, build your cart in seconds, and follow your order
            from kitchen to doorstep.
          </p>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 28 }}>
            <Link
              to="/menu"
              className="btn"
              style={{ display: "inline-flex", alignItems: "center", color: "#fff" }}
            >
              Browse the menu
            </Link>
            <Link
              to="/login"
              className="btn btn-outline"
              style={{ display: "inline-flex", alignItems: "center", color: "var(--ink)" }}
            >
              Log in
            </Link>
          </div>

          <div
            style={{
              display: "flex",
              gap: 24,
              flexWrap: "wrap",
              marginTop: 28,
              fontSize: 14,
              color: "var(--muted)",
            }}
          >
            {perks.map((p) => (
              <span key={p}>✓ {p}</span>
            ))}
          </div>
        </div>

        <div style={{ flex: "1 1 340px", display: "flex", justifyContent: "center" }}>
          <LiveTracker />
        </div>
      </section>

      {popular.length > 0 && (
        <section className="container" style={{ padding: "0 24px 64px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <h2 style={{ fontSize: 34 }}>Popular right now</h2>
            <Link to="/menu" style={{ fontWeight: 600, color: "var(--accent)" }}>
              View full menu
            </Link>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 24,
            }}
          >
            {popular.map((item) => (
              <div key={item._id} className="card" style={{ display: "flex", flexDirection: "column" }}>
                <DishImage item={item} />
                <div
                  style={{
                    padding: 18,
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    flex: 1,
                  }}
                >
                  <strong style={{ fontSize: 17 }}>{item.name}</strong>
                  <span style={{ fontSize: 14, color: "var(--muted)", flex: 1 }}>
                    {item.description}
                  </span>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 10,
                    }}
                  >
                    <strong>₹ {item.price}</strong>
                    <button
                      className="btn"
                      onClick={() => add(item)}
                      aria-label={"Add " + item.name + " to cart"}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section style={{ background: "#fff", padding: "64px 0" }}>
        <div className="container">
          <h2 style={{ fontSize: 34, marginBottom: 32 }}>How it works</h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 32,
            }}
          >
            {steps.map((s) => (
              <div key={s.n}>
                <div
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: 44,
                    fontWeight: 700,
                    color: "var(--accent)",
                  }}
                >
                  {s.n}
                </div>
                <strong style={{ fontSize: 18 }}>{s.title}</strong>
                <p style={{ color: "var(--muted)", lineHeight: 1.6 }}>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}