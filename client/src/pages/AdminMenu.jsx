import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const EMPTY = {
  name: "",
  description: "",
  price: "",
  category: "",
  restaurant: "FoodDash Kitchen",
  image: "",
  available: true,
};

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

export default function AdminMenu() {
  const { user } = useAuth();
  const isAdmin = user && user.role === "admin";

  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = () =>
    api
      .get("/menu/admin/all")
      .then((res) => setItems(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load the menu"))
      .finally(() => setLoading(false));

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const startEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name,
      description: item.description || "",
      price: item.price,
      category: item.category,
      restaurant: item.restaurant || "FoodDash Kitchen",
      image: item.image || "",
      available: item.available,
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const reset = () => {
    setEditingId(null);
    setForm(EMPTY);
  };

  const save = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const body = { ...form, price: Number(form.price) };
      if (editingId) {
        await api.put("/menu/" + editingId, body);
        setMessage("Dish updated");
      } else {
        await api.post("/menu", body);
        setMessage("Dish added");
      }
      reset();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the dish");
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (item) => {
    setError("");
    try {
      await api.put("/menu/" + item._id, { available: !item.available });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update the dish");
    }
  };

  const remove = async (item) => {
    if (!window.confirm("Delete " + item.name + "? This cannot be undone.")) return;
    setError("");
    try {
      await api.delete("/menu/" + item._id);
      setMessage("Dish deleted");
      if (editingId === item._id) reset();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete the dish");
    }
  };

  if (!user) {
    return (
      <div className="container" style={{ padding: "64px 24px", minHeight: 360 }}>
        <h1 style={{ fontSize: 36 }}>Admin login required</h1>
        <Link
          to="/login"
          className="btn"
          style={{ display: "inline-flex", alignItems: "center", color: "#fff", marginTop: 16 }}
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
        <p style={{ color: "var(--muted)", marginTop: 12 }}>
          Your account does not have access to this page.
        </p>
      </div>
    );
  }

  const categories = [...new Set(items.map((i) => i.category))];

  return (
    <div className="container" style={{ padding: "48px 24px" }}>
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
        <h1 style={{ fontSize: 36 }}>Manage menu</h1>
        <Link
          to="/admin"
          className="btn btn-outline"
          style={{ display: "inline-flex", alignItems: "center", color: "var(--ink)" }}
        >
          Back to orders
        </Link>
      </div>

      <form
        onSubmit={save}
        className="card"
        style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16, marginBottom: 32 }}
      >
        <h2 style={{ fontSize: 22 }}>{editingId ? "Edit dish" : "Add a new dish"}</h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
          <label style={label}>
            Name
            <input style={field} value={form.name} onChange={set("name")} required />
          </label>
          <label style={label}>
            Price (₹)
            <input
              style={field}
              type="number"
              min="0"
              value={form.price}
              onChange={set("price")}
              required
            />
          </label>
          <label style={label}>
            Category
            <input
              style={field}
              list="categories"
              value={form.category}
              onChange={set("category")}
              placeholder="Pizza, Burgers..."
              required
            />
            <datalist id="categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>
        </div>

        <label style={label}>
          Description
          <input style={field} value={form.description} onChange={set("description")} />
        </label>

        <label style={label}>
          Photo link (optional)
          <input
            style={field}
            value={form.image}
            onChange={set("image")}
            placeholder="Leave empty to use /images/dish-name.jpg"
          />
        </label>

        <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 500 }}>
          <input
            type="checkbox"
            checked={form.available}
            onChange={(e) => setForm({ ...form, available: e.target.checked })}
          />
          Available on the menu
        </label>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button className="btn" type="submit" disabled={busy}>
            {busy ? "Saving..." : editingId ? "Save changes" : "Add dish"}
          </button>
          {editingId && (
            <button className="btn btn-outline" type="button" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {message && (
        <p role="status" style={{ color: "var(--green)", fontWeight: 600 }}>
          {message}
        </p>
      )}
      {error && (
        <p role="alert" style={{ color: "var(--accent)" }}>
          {error}
        </p>
      )}
      {loading && <p>Loading dishes...</p>}

      {items.length > 0 && (
        <div className="card" style={{ overflowX: "auto", padding: "8px 20px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, minWidth: 640 }}>
            <thead>
              <tr style={{ textAlign: "left", color: "var(--muted)" }}>
                <th style={{ padding: "14px 8px" }}>Dish</th>
                <th>Category</th>
                <th>Price</th>
                <th>On menu</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id} style={{ borderTop: "1px solid var(--line)" }}>
                  <td style={{ padding: "12px 8px", fontWeight: 600 }}>{item.name}</td>
                  <td>{item.category}</td>
                  <td>₹ {item.price}</td>
                  <td>
                    <span
                      style={{
                        padding: "4px 12px",
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 600,
                        background: item.available ? "#dcefe4" : "#eadfd3",
                        color: item.available ? "var(--green)" : "var(--muted)",
                      }}
                    >
                      {item.available ? "Visible" : "Hidden"}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", padding: "8px 0" }}>
                      <button className="btn btn-outline" onClick={() => startEdit(item)}>
                        Edit
                      </button>
                      <button className="btn btn-outline" onClick={() => toggle(item)}>
                        {item.available ? "Hide" : "Show"}
                      </button>
                      <button className="btn btn-outline" onClick={() => remove(item)}>
                        Delete
                      </button>
                    </div>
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