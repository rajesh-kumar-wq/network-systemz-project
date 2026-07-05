import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import { getOrderTotals } from "../utils/orderTotals.js";

export default function Cart({ cart, updateQuantity, removeFromCart, clearCart }) {
  const { subtotal, discount, shipping, total } = getOrderTotals(cart);

  if (cart.length === 0) {
    return <EmptyState title="Your cart is empty" text="Add fandom drops to your bag and they will show here." />;
  }

  return (
    <section className="cart-page page-shell section-space">
      <div className="cart-heading reveal-up">
        <div>
          <span className="eyebrow">Shopping Bag</span>
          <h1>Your Cart</h1>
        </div>
        <button type="button" onClick={clearCart}>Clear Cart</button>
      </div>

      <div className="cart-layout">
        <div className="cart-list">
          {cart.map((item) => (
            <article key={`${item.id}-${item.size}`} className="cart-item reveal-up">
              <Link to={`/product/${item.id}`} className={`cart-art product-art product-art--${item.gradient}`}>
                <span>{item.badge}</span>
              </Link>
              <div className="cart-info">
                <span>{item.category}</span>
                <h3>{item.title}</h3>
                <p>Size: {item.size}</p>
                <div className="quantity-control">
                  <button type="button" onClick={() => updateQuantity(item.id, item.size, item.quantity - 1)}>-</button>
                  <strong>{item.quantity}</strong>
                  <button type="button" onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)}>+</button>
                </div>
              </div>
              <div className="cart-price">
                <strong>₹ {item.price * item.quantity}</strong>
                <button type="button" onClick={() => removeFromCart(item.id, item.size)}>Remove</button>
              </div>
            </article>
          ))}
        </div>

        <aside className="order-summary reveal-up">
          <h2>Order Summary</h2>
          <div><span>Subtotal</span><strong>₹ {subtotal}</strong></div>
          <div><span>Discount</span><strong>- ₹ {discount}</strong></div>
          <div><span>Shipping</span><strong>{shipping === 0 ? "Free" : `₹ ${shipping}`}</strong></div>
          <div className="summary-total"><span>Total</span><strong>₹ {total}</strong></div>
          <Link to="/checkout" className="btn btn--primary">Checkout</Link>
          <Link to="/shop" className="continue-link">Continue Shopping</Link>
        </aside>
      </div>
    </section>
  );
}
