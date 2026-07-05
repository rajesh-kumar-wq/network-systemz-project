import { Link } from "react-router-dom";
import CheckoutSteps from "../components/CheckoutSteps.jsx";
import CheckoutSummary from "../components/CheckoutSummary.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function Checkout({ cart }) {
  if (cart.length === 0) {
    return <EmptyState title="Your cart is empty" text="Add products before starting checkout." />;
  }

  return (
    <section className="checkout-page page-shell section-space">
      <div className="checkout-head reveal-up">
        <span className="eyebrow">Secure Checkout</span>
        <h1>Confirm Your Order</h1>
        <p>Review your fandom fits before adding delivery address and payment details.</p>
      </div>

      <CheckoutSteps active="checkout" />

      <div className="checkout-layout">
        <div className="checkout-card reveal-up">
          <h2>Order Items</h2>
          <div className="checkout-products">
            {cart.map((item) => (
              <article key={`${item.id}-${item.size}`} className="checkout-product">
                <div className={`checkout-product__art product-art product-art--${item.gradient}`}>
                  <span>{item.badge}</span>
                </div>
                <div>
                  <small>{item.category}</small>
                  <h3>{item.title}</h3>
                  <p>Size: {item.size} • Quantity: {item.quantity}</p>
                </div>
                <strong>₹ {item.price * item.quantity}</strong>
              </article>
            ))}
          </div>
          <div className="checkout-actions">
            <Link className="btn btn--outline" to="/cart">Back to Cart</Link>
            <Link className="btn btn--primary" to="/checkout/address">Continue to Address</Link>
          </div>
        </div>

        <CheckoutSummary cart={cart} />
      </div>
    </section>
  );
}
