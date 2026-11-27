import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

const DELIVERY_FEE = 30;

export default function Cart() {
  const { items, changeQty, remove, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: "64px 24px", minHeight: 360 }}>
        <h1 style={{ fontSize: 36 }}>Your cart is empty</h1>
        <p style={{ color: "var(--muted)", margin: "12px 0 24px" }}>
          Add some delicious dishes from the menu.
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

  return (
    <div className="container" style={{ padding: "48px 24px" }}>
      <h1 style={{ fontSize: 36, marginBottom: 24 }}>Your cart</h1>

      <div style={{ display: "flex", gap: 32, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 480px", display: "flex", flexDirection: "column", gap: 14 }}>
          {items.map((item) => (
            <div
              key={item._id}
              className="card"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: 16,
                flexWrap: "wrap",
              }}
            >
              <div style={{ flex: "1 1 180px" }}>
                <strong style={{ fontSize: 17 }}>{item.name}</strong>
                <div style={{ color: "var(--muted)", fontSize: 14, marginTop: 4 }}>
                  ₹ {item.price} each
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <button
                  className="btn btn-outline"
                  style={{ padding: 0, width: 44 }}
                  onClick={() => changeQty(item._id, -1)}
                  aria-label={"Remove one " + item.name}
                >
                  −
                </button>
                <strong style={{ minWidth: 20, textAlign: "center" }}>{item.quantity}</strong>
                <button
                  className="btn btn-outline"
                  style={{ padding: 0, width: 44 }}
                  onClick={() => changeQty(item._id, 1)}
                  aria-label={"Add one " + item.name}
                >
                  +
                </button>
              </div>

              <strong style={{ minWidth: 80, textAlign: "right" }}>
                ₹ {item.price * item.quantity}
              </strong>

              <button
                className="btn btn-outline"
                onClick={() => remove(item._id)}
                aria-label={"Remove " + item.name + " from cart"}
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <aside
          className="card"
          style={{
            flex: "0 1 340px",
            padding: 24,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <h2 style={{ fontSize: 22 }}>Order summary</h2>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Subtotal</span>
            <strong>₹ {subtotal}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Delivery</span>
            <strong>₹ {DELIVERY_FEE}</strong>
          </div>
          <hr style={{ border: 0, borderTop: "1px solid var(--line)", width: "100%" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20 }}>
            <strong>Total</strong>
            <strong>₹ {subtotal + DELIVERY_FEE}</strong>
          </div>
          <Link
            to="/checkout"
            className="btn"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: 48,
              color: "#fff",
            }}
          >
            Go to checkout
          </Link>
        </aside>
      </div>
    </div>
  );
}