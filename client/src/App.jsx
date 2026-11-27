import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Cart from "./pages/Cart";
import Login from "./pages/Login";

function Soon({ title }) {
  return (
    <div className="container" style={{ padding: "64px 24px", minHeight: 320 }}>
      <h1 style={{ fontSize: 36 }}>{title}</h1>
      <p style={{ color: "var(--muted)" }}>This page is coming soon.</p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/orders" element={<Soon title="My orders" />} />
        <Route path="/checkout" element={<Soon title="Checkout" />} />
      </Routes>
      <Footer />
    </>
  );
}