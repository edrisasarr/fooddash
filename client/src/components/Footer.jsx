const INSTAGRAM = "https://instagram.com/eddiemurphy9357";
const FACEBOOK = "https://www.facebook.com/share/1EJCFBfwfD/";
const EMAIL = "edrisasarr22@gmail.com";

const linkStyle = { color: "#f3e9dd", fontSize: 15 };

export default function Footer() {
  return (
    <footer style={{ background: "var(--ink)", color: "#f3e9dd", marginTop: 64 }}>
      <div
        className="container"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 32,
          justifyContent: "space-between",
          padding: "48px 24px",
        }}
      >
        <div>
          <h2 style={{ color: "#fff", fontSize: 24 }}>FoodDash</h2>
          <p style={{ color: "#d9ccbe", fontSize: 14 }}>
            Food delivery, made simple.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <strong style={{ color: "#fff" }}>Contact us</strong>
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" style={linkStyle}>
            Instagram
          </a>
          <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" style={linkStyle}>
            Facebook
          </a>
          <a href={"mailto:" + EMAIL} style={linkStyle}>
            {EMAIL}
          </a>
        </div>
      </div>

      <div
        style={{
          borderTop: "1px solid #3a322c",
          textAlign: "center",
          padding: 16,
          fontSize: 13,
          color: "#d9ccbe",
        }}
      >
        © 2026 FoodDash · Project-II by Edrisa Sarr
      </div>
    </footer>
  );
}