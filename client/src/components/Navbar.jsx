import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { count } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header style={{ background: "#fff", borderBottom: "1px solid var(--line)" }}>
      <div
        className="container"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 24,
          flexWrap: "wrap",
          padding: "16px 24px",
        }}
      >
        <Link
          to="/"
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 26,
            fontWeight: 700,
            color: "var(--accent)",
          }}
        >
          FoodDash
        </Link>

        <nav
          style={{
            display: "flex",
            gap: 24,
            marginLeft: "auto",
            fontWeight: 500,
            fontSize: 15,
          }}
        >
          <Link to="/">Home</Link>
          <Link to="/menu">Menu</Link>
          <Link to="/orders">My orders</Link>
          {user && user.role === "admin" && (
            <Link to="/admin" style={{ color: "var(--accent)", fontWeight: 700 }}>
              Admin
            </Link>
          )}
        </nav>

        {user ? (
          <>
            <span style={{ fontSize: 15, fontWeight: 500 }}>Hi, {user.name}</span>
            <button className="btn btn-outline" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="btn btn-outline"
            style={{ display: "inline-flex", alignItems: "center", color: "var(--ink)" }}
          >
            Log in
          </Link>
        )}

        <Link
          to="/cart"
          className="btn"
          style={{ display: "inline-flex", alignItems: "center", color: "#fff" }}
        >
          Cart ({count})
        </Link>
      </div>
    </header>
  );
}