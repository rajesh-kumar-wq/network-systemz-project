import { Link } from "react-router-dom";

export default function EmptyState({ title, text, buttonText = "Start Shopping", to = "/shop" }) {
  return (
    <section className="empty-state page-shell reveal-up">
      <div className="empty-state__icon">🛍</div>
      <h1>{title}</h1>
      <p>{text}</p>
      <Link className="btn btn--primary" to={to}>{buttonText}</Link>
    </section>
  );
}
