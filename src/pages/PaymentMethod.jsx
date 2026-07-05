import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CheckoutSteps from "../components/CheckoutSteps.jsx";
import CheckoutSummary from "../components/CheckoutSummary.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { getOrderTotals } from "../utils/orderTotals.js";
import { api } from "../api/client.js";

export default function PaymentMethod({ cart, clearCart, user }) {
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [successOrder, setSuccessOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const totals = useMemo(() => getOrderTotals(cart), [cart]);

  const address = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("fandom_address")) || null;
    } catch {
      return null;
    }
  }, []);

  if (!user) {
    return (
      <EmptyState
        title="Login required"
        text="Please login or create an account before payment so your order can be tracked."
        buttonText="Login / Sign Up"
        to="/login"
      />
    );
  }

  if (cart.length === 0 && !successOrder) {
    return (
      <EmptyState
        title="Your cart is empty"
        text="Add products before choosing payment method."
      />
    );
  }

  const saveLocalOrder = (order) => {
    const oldOrders = JSON.parse(localStorage.getItem("fandom_orders") || "[]");
    localStorage.setItem("fandom_orders", JSON.stringify([order, ...oldOrders]));
  };

  const openRazorpay = (order) => {
    const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;

    if (!razorpayKey) {
      setError("Razorpay frontend key missing. Add VITE_RAZORPAY_KEY_ID in frontend .env");
      return;
    }

    if (!window.Razorpay) {
      setError("Razorpay script not loaded. Add checkout.js script in index.html");
      return;
    }

    if (!order?.razorpay_order_id) {
      setError("Razorpay order id missing from backend.");
      return;
    }

    const options = {
      key: razorpayKey,
      amount: Math.round(Number(order.total) * 100),
      currency: "INR",
      name: "Fandom Fits",
      description: `Order ${order.order_number}`,
      order_id: order.razorpay_order_id,

      prefill: {
        name: address?.fullName || "",
        email: address?.email || "",
        contact: address?.phone || "",
      },

      theme: {
        color: "#e11b23",
      },

      handler: async (response) => {
        try {
          setLoading(true);

          const verified = await api.verifyPayment({
            order_id: order.id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });

          setSuccessOrder(verified);
          saveLocalOrder(verified);
          clearCart();
        } catch (err) {
          setError(err.message || "Payment verification failed");
        } finally {
          setLoading(false);
        }
      },

      modal: {
        ondismiss: () => {
          setError("Payment cancelled. You can try again.");
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const placeOrder = async () => {
    if (!address?.fullName) {
      navigate("/checkout/address");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const order = await api.createOrder({
        cart,
        address,
        payment_method: paymentMethod === "razorpay" ? "RAZORPAY" : "COD",
      });

      if (paymentMethod === "razorpay") {
        openRazorpay(order);
      } else {
        setSuccessOrder(order);
        saveLocalOrder(order);
        clearCart();
      }
    } catch (err) {
      setError(err.message || "Unable to place order");
    } finally {
      setLoading(false);
    }
  };

  if (successOrder) {
    return (
      <section className="order-success page-shell section-space reveal-up">
        <div className="order-success__icon">✓</div>
        <span className="eyebrow">Order Placed</span>
        <h1>Thank you for shopping!</h1>
        <p>
          Order #{successOrder.order_number} placed successfully. Expected
          delivery: {successOrder.expected_delivery}.
        </p>

        <div className="checkout-actions order-success__actions">
          <Link className="btn btn--primary" to="/orders">
            View My Orders
          </Link>
          <Link className="btn btn--outline" to="/shop">
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page page-shell section-space">
      <div className="checkout-head reveal-up">
        <span className="eyebrow">Payment</span>
        <h1>Payment Method</h1>
        <p>Select Razorpay online payment or COD to place the order.</p>
      </div>

      <CheckoutSteps active="payment" />

      <div className="checkout-layout">
        <div className="checkout-card payment-card reveal-up">
          <h2>Choose Payment</h2>

          <label
            className={`payment-option ${paymentMethod === "razorpay" ? "payment-option--active" : ""
              }`}
          >
            <input
              type="radio"
              name="payment"
              checked={paymentMethod === "razorpay"}
              onChange={() => setPaymentMethod("razorpay")}
            />
            <span>💳</span>
            <div>
              <strong>Razorpay Online Payment</strong>
              <small>UPI, card, net banking, or wallet.</small>
            </div>
          </label>

          <label
            className={`payment-option ${paymentMethod === "cod" ? "payment-option--active" : ""
              }`}
          >
            <input
              type="radio"
              name="payment"
              checked={paymentMethod === "cod"}
              onChange={() => setPaymentMethod("cod")}
            />
            <span>📦</span>
            <div>
              <strong>Cash on Delivery</strong>
              <small>Pay when product reaches your home.</small>
            </div>
          </label>

          <div className="address-preview">
            <h3>Delivery Address</h3>

            {address?.fullName ? (
              <p>
                {address.fullName}, {address.phone}
                <br />
                {address.addressLine}, {address.city}, {address.state} -{" "}
                {address.pincode}
              </p>
            ) : (
              <p>No address saved.</p>
            )}
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="checkout-actions">
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => navigate("/checkout/address")}
            >
              Back
            </button>

            <button
              type="button"
              className="btn btn--primary"
              onClick={placeOrder}
              disabled={loading}
            >
              {loading
                ? "Processing..."
                : paymentMethod === "razorpay"
                  ? `Pay ₹ ${totals.total} With Razorpay`
                  : "Place COD Order"}
            </button>
          </div>
        </div>

        <CheckoutSummary cart={cart} />
      </div>
    </section>
  );
}