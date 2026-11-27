import { useEffect, useState } from "react";
import api from "../api";
import { useCart } from "../context/CartContext";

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

// Shows the dish photo, or a colour block if there is no photo yet
function DishImage({ item }) {
  const [failed, setFailed] = useState(false);
  const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const src = item.image || "/images/" + slug + ".jpg";

  if (failed) {
    return (
      <div
        style={{
          height: 160,
          background: COLORS[item.category] || "#ccc",
          display: "flex",
          alignItems: "flex-end",
          padding: 12,
          fontSize: 13,
          fontWeight: 600,
          color: "var(--ink)",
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
      style={{ width: "100%", height: 160, objectFit: "cover", display: "block" }}
    />
  );
}

export default function Menu() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { add } = useCart();

  useEffect(() => {
    api
      .get("/menu")
      .then((res) => setItems(res.data))
      .catch(() => setError("Could not load the menu. Is the server running?"))
      .finally(() => setLoading(false));
  }, []);

  const categories = ["All", ...new Set(items.map((i) => i.category))];

  const shown = items.filter(
    (i) =>
      (category === "All" || i.category === category) &&
      i.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container" style={{ padding: "48px 24px" }}>
      <h1 style={{ fontSize: 40 }}>Our menu</h1>
      <p style={{ color: "var(--muted)", marginTop: 8 }}>
        Fresh dishes, made to order.
      </p>

      <label htmlFor="search" style={{ position: "absolute", left: -9999 }}>
        Search dishes
      </label>
      <input
        id="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search dishes..."
        style={{
          width: "100%",
          maxWidth: 420,
          minHeight: 44,
          margin: "24px 0 16px",
          padding: "0 16px",
          border: "1px solid var(--line)",
          borderRadius: 999,
          font: "400 16px Inter, sans-serif",
          background: "#fff",
        }}
      />

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 32 }}>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={c === category ? "btn" : "btn btn-outline"}
            style={c === category ? { background: "var(--ink)" } : {}}
          >
            {c}
          </button>
        ))}
      </div>

      {loading && <p>Loading menu...</p>}
      {error && <p style={{ color: "var(--accent)" }}>{error}</p>}
      {!loading && !error && shown.length === 0 && <p>No dishes found.</p>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
          gap: 24,
        }}
      >
        {shown.map((item) => (
          <div key={item._id} className="card" style={{ display: "flex", flexDirection: "column" }}>
            <DishImage item={item} />
            <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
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
    </div>
  );
}