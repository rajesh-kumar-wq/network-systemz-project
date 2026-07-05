import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import { api } from "../api/client.js";

const statusText = {
  PLACED: "Order placed",
  CONFIRMED: "Confirmed",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export default function Orders({ user }) {
  const [orders, setOrders] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fandom_orders")) || []; } catch { return []; }
  });
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    api.getOrders()
      .then((data) => setOrders(data))
      .catch((err) => setError(err.message || "Unable to load orders"))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return <EmptyState title="Login to view orders" text="Your order tracking page shows expected delivery date and payment status after login." buttonText="Login / Sign Up" to="/login" />;
  }

  if (loading) {
    return <section className="page-shell section-space"><h1>Loading orders...</h1></section>;
  }

  if (!orders.length) {
    return <EmptyState title="No orders yet" text="Once you place an order, delivery date and status will show here." />;
  }

  return (
    <section className="orders-page page-shell section-space">
      <div className="section-title section-title--center reveal-up">
        <span className="eyebrow">Order Tracking</span>
        <h1>Your Orders</h1>
        <p>Check what you ordered, payment status, and expected delivery date.</p>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="orders-list">
        {orders.map((order) => (
          <article className="order-card reveal-up" key={order.id || order.order_number}>
            <div className="order-card__top">
              <div>
                <span>Order #{order.order_number}</span>
                <h3>{statusText[order.status] || order.status}</h3>
              </div>
              <strong>₹ {order.total}</strong>
            </div>
            <div className="order-meta-grid">
              <div><small>Expected Delivery</small><b>{order.expected_delivery}</b></div>
              <div><small>Payment</small><b>{order.payment_method} • {order.payment_status}</b></div>
              <div><small>Placed On</small><b>{new Date(order.created_at).toLocaleDateString()}</b></div>
            </div>
            <div className="order-items">
              {order.items?.map((item) => (
                <div key={`${order.id}-${item.product_id}-${item.size}`}>
                  <span>{item.title} • Size {item.size} • Qty {item.quantity}</span>
                  <b>₹ {item.line_total || item.price * item.quantity}</b>
                </div>
              ))}
            </div>
            {order.address && (
              <p className="order-address">Deliver to: {order.address.fullName}, {order.address.addressLine}, {order.address.city} - {order.address.pincode}</p>
            )}
          </article>
        ))}
      </div>
      <div className="checkout-actions orders-actions">
        <Link className="btn btn--primary" to="/shop">Continue Shopping</Link>
      </div>
    </section>
  );
}
