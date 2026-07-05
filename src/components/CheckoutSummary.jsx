import { getOrderTotals } from "../utils/orderTotals.js";

export default function CheckoutSummary({ cart }) {
  const { subtotal, discount, shipping, total } = getOrderTotals(cart);

  return (
    <aside className="checkout-summary reveal-up">
      <h2>Order Summary</h2>
      <div className="checkout-summary__items">
        {cart.map((item) => (
          <article key={`${item.id}-${item.size}`}>
            <div className={`checkout-summary__art product-art product-art--${item.gradient}`}>
              <span>{item.badge}</span>
            </div>
            <div>
              <strong>{item.title}</strong>
              <small>Size {item.size} • Qty {item.quantity}</small>
            </div>
            <b>₹ {item.price * item.quantity}</b>
          </article>
        ))}
      </div>
      <div className="checkout-summary__row"><span>Subtotal</span><strong>₹ {subtotal}</strong></div>
      <div className="checkout-summary__row"><span>Discount</span><strong>- ₹ {discount}</strong></div>
      <div className="checkout-summary__row"><span>Shipping</span><strong>{shipping === 0 ? "Free" : `₹ ${shipping}`}</strong></div>
      <div className="checkout-summary__total"><span>Total Payable</span><strong>₹ {total}</strong></div>
    </aside>
  );
}
