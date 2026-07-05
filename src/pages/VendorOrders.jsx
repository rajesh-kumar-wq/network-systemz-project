import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { api } from "../api/client.js";

export default function VendorOrders({ user }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.vendorOrders().then(setOrders).catch((err) => setError(err.message));
  }, []);

  if (!user) return <Navigate to="/vendor/login" replace />;
  if (user.role !== "vendor") return <Navigate to="/" replace />;

  return (
    <>
      <PageHero eyebrow="Vendor" title="Vendor Orders" text="View orders that contain your products." variant="shop" />
      <section className="page-shell section-space vendor-product-list">
        {error && <div className="form-error">{error}</div>}
        {orders.map((order) => (
          <div className="vendor-product-row" key={order.id}>
            <div>
              <strong>{order.order_number}</strong>
              <span>{order.status} • {order.payment_status} • ₹{order.total}</span>
            </div>
            <small>{new Date(order.created_at).toLocaleString()}</small>
          </div>
        ))}
        {orders.length === 0 && <p>No vendor orders yet.</p>}
      </section>
    </>
  );
}
