import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CheckoutSteps from "../components/CheckoutSteps.jsx";
import CheckoutSummary from "../components/CheckoutSummary.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function AddressDetails({ cart }) {
  const navigate = useNavigate();
  const [address, setAddress] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("fandom_address")) || {
        fullName: "", phone: "", email: "", addressLine: "", city: "", state: "", pincode: "",
      };
    } catch {
      return { fullName: "", phone: "", email: "", addressLine: "", city: "", state: "", pincode: "" };
    }
  });

  if (cart.length === 0) {
    return <EmptyState title="Your cart is empty" text="Add products before adding address details." />;
  }

  const updateField = (field, value) => setAddress((data) => ({ ...data, [field]: value }));

  const submitAddress = (event) => {
    event.preventDefault();
    localStorage.setItem("fandom_address", JSON.stringify(address));
    navigate("/checkout/payment");
  };

  return (
    <section className="checkout-page page-shell section-space">
      <div className="checkout-head reveal-up">
        <span className="eyebrow">Delivery Details</span>
        <h1>Address Details</h1>
        <p>Enter the customer delivery address for this order.</p>
      </div>

      <CheckoutSteps active="address" />

      <div className="checkout-layout">
        <form className="checkout-card checkout-form reveal-up" onSubmit={submitAddress}>
          <h2>Shipping Address</h2>
          <div className="form-grid">
            <label>
              Full Name
              <input required value={address.fullName} onChange={(event) => updateField("fullName", event.target.value)} placeholder="Enter full name" />
            </label>
            <label>
              Phone Number
              <input required value={address.phone} onChange={(event) => updateField("phone", event.target.value)} placeholder="Enter phone number" />
            </label>
            <label>
              Email
              <input type="email" required value={address.email} onChange={(event) => updateField("email", event.target.value)} placeholder="Enter email address" />
            </label>
            <label>
              Pincode
              <input required value={address.pincode} onChange={(event) => updateField("pincode", event.target.value)} placeholder="Enter pincode" />
            </label>
            <label className="form-grid__wide">
              Full Address
              <textarea required value={address.addressLine} onChange={(event) => updateField("addressLine", event.target.value)} placeholder="House no, street, area" rows="4" />
            </label>
            <label>
              City
              <input required value={address.city} onChange={(event) => updateField("city", event.target.value)} placeholder="Enter city" />
            </label>
            <label>
              State
              <input required value={address.state} onChange={(event) => updateField("state", event.target.value)} placeholder="Enter state" />
            </label>
          </div>
          <div className="checkout-actions">
            <button type="button" className="btn btn--outline" onClick={() => navigate("/checkout")}>Back</button>
            <button type="submit" className="btn btn--primary">Continue to Payment</button>
          </div>
        </form>

        <CheckoutSummary cart={cart} />
      </div>
    </section>
  );
}
