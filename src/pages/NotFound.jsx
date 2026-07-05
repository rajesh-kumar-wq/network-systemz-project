import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="not-found page-shell">
      <span className="eyebrow">404</span>
      <h1>Page Not Found</h1>
      <p>The page you opened does not exist in this React store.</p>
      <Link className="btn btn--primary" to="/">Go Home</Link>
    </section>
  );
}
