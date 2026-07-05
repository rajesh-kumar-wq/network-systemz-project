import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Men", to: "/men" },
  { label: "Women", to: "/women" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Orders", to: "/orders" },
  { label: "Vendor", to: "/vendor/login" },
];

export default function Navbar({ cartCount, wishlistCount, user, logout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
      <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
        Fandom<span>Fits</span>
      </Link>

      <button
        className={`menu-toggle ${menuOpen ? "menu-toggle--open" : ""}`}
        type="button"
        aria-label="Toggle navigation"
        onClick={() => setMenuOpen((value) => !value)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav className={`nav-links ${menuOpen ? "nav-links--open" : ""}`}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) => (isActive ? "active" : undefined)}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="nav-actions">
        <Link to="/wishlist" className="nav-icon" aria-label="Wishlist">
          ♡
          {wishlistCount > 0 && <span>{wishlistCount}</span>}
        </Link>
        <Link to="/cart" className="nav-icon" aria-label="Cart">
          🛍
          {cartCount > 0 && <span>{cartCount}</span>}
        </Link>
        {user?.role === "vendor" && <Link to="/vendor/dashboard" className="nav-login">Dashboard</Link>}
        {user ? (
          <button type="button" className="nav-login" onClick={logout}>Logout</button>
        ) : (
          <Link to="/login" className="nav-login">Login</Link>
        )}
      </div>
    </header>
  );
}
