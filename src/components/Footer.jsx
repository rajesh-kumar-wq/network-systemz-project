import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__glow" />
      <div className="footer__grid page-shell">
        <div>
          <Link to="/" className="footer__brand">Fandom<span>Fits</span></Link>
          <p>
            Premium fandom merchandise for Marvel, DC, Anime, Wizarding World, Star Wars and more.
          </p>
          <div className="socials" aria-label="Social links">
            <a href="#">IG</a>
            <a href="#">YT</a>
            <a href="#">X</a>
            <a href="#">WA</a>
          </div>
        </div>
        <div>
          <h4>Store</h4>
          <Link to="/shop">All Products</Link>
          <Link to="/men">Men</Link>
          <Link to="/women">Women</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>
        <div>
          <h4>Support</h4>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
          <a href="#">Shipping Policy</a>
          <a href="#">Returns</a>
        </div>
        <div>
          <h4>Newsletter</h4>
          <p>Get early access to limited drops and fan-exclusive launches.</p>
          <form className="footer-form" onSubmit={(event) => event.preventDefault()}>
            <input type="email" placeholder="Email address" />
            <button type="submit">Join</button>
          </form>
        </div>
      </div>
      <div className="footer__bottom page-shell">
        <span>© 2026 Fandom Fits. All rights reserved.</span>
        <span>Designed in React format.</span>
      </div>
    </footer>
  );
}
