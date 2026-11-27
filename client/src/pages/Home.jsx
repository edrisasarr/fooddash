import { Link } from "react-router-dom";

const steps = [
  { n: "01", title: "Pick your food", text: "Browse the menu and add your favourite dishes." },
  { n: "02", title: "Checkout securely", text: "Confirm your address and choose how to pay." },
  { n: "03", title: "Track and enjoy", text: "Watch your order status update until it arrives." },
];

export default function Home() {
  return (
    <>
      <section className="container" style={{ padding: "72px 24px" }}>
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
            fontSize: "clamp(36px, 6vw, 64px)",
            lineHeight: 1.05,
            margin: "16px 0",
            maxWidth: 720,
          }}
        >
          Your favourite food, at your door in 30 minutes.
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.6, color: "var(--muted)", maxWidth: 520 }}>
          Browse the menu, build your cart in seconds, and follow your order
          from kitchen to doorstep.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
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
      </section>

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