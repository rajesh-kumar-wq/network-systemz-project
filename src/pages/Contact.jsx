import { useState } from "react";
import PageHero from "../components/PageHero.jsx";
import { api } from "../api/client.js";

const initialVendor = {
  shop_name: "",
  owner_name: "",
  email: "",
  phone: "",
  business_address: "",
  city: "",
  state: "",
  pincode: "",
  gst_number: "",
  message: "",
};

export default function Contact() {
  const [vendorForm, setVendorForm] = useState(initialVendor);
  const [vendorMessage, setVendorMessage] = useState("");
  const [vendorError, setVendorError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateVendor = (field, value) => setVendorForm((data) => ({ ...data, [field]: value }));

  const submitVendor = async (event) => {
    event.preventDefault();
    setVendorError("");
    setVendorMessage("");
    setLoading(true);
    try {
      await api.applyVendor(vendorForm);
      setVendorForm(initialVendor);
      setVendorMessage("Vendor request sent successfully. Admin will verify and send login ID/password to your email after approval.");
    } catch (err) {
      setVendorError(err.message || "Vendor request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Need Help With A Drop?"
        text="Use this page for support and vendor partnership requests."
        variant="contact"
      />

      <section className="contact-section page-shell section-space">
        <div className="contact-info reveal-up">
          <span className="eyebrow">Support</span>
          <h2>Let’s Talk Fandom Fits</h2>
          <p>For vendor access, fill the vendor application form. Admin will approve only valid sellers and send credentials by email.</p>
          <div className="contact-card"><strong>Email</strong><span>support@fandomfits.com</span></div>
          <div className="contact-card"><strong>Phone</strong><span>+91 98765 43210</span></div>
          <div className="contact-card"><strong>Location</strong><span>India • Online Store</span></div>
        </div>

        <form className="contact-form reveal-up" onSubmit={(event) => event.preventDefault()}>
          <h2>Customer Support</h2>
          <label>Name<input type="text" placeholder="Your name" required /></label>
          <label>Email<input type="email" placeholder="you@example.com" required /></label>
          <label>Subject<input type="text" placeholder="Order / collaboration / support" /></label>
          <label>Message<textarea rows="6" placeholder="Tell us what you need..." /></label>
          <button type="submit" className="btn btn--primary">Send Message</button>
        </form>
      </section>

      <section className="page-shell section-space vendor-apply-section">
        <div className="section-heading">
          <span className="eyebrow">Vendor Application</span>
          <h2>Apply To Sell On FandomFits</h2>
          <p>Fill your shop details. Admin will check your request and approve/reject it.</p>
        </div>
        <form className="contact-form vendor-apply-form" onSubmit={submitVendor}>
          <label>Shop Name<input value={vendorForm.shop_name} onChange={(e) => updateVendor("shop_name", e.target.value)} required /></label>
          <label>Owner Name<input value={vendorForm.owner_name} onChange={(e) => updateVendor("owner_name", e.target.value)} required /></label>
          <label>Email<input type="email" value={vendorForm.email} onChange={(e) => updateVendor("email", e.target.value)} required /></label>
          <label>Phone<input value={vendorForm.phone} onChange={(e) => updateVendor("phone", e.target.value)} required /></label>
          <label>Business Address<textarea rows="4" value={vendorForm.business_address} onChange={(e) => updateVendor("business_address", e.target.value)} required /></label>
          <label>City<input value={vendorForm.city} onChange={(e) => updateVendor("city", e.target.value)} required /></label>
          <label>State<input value={vendorForm.state} onChange={(e) => updateVendor("state", e.target.value)} required /></label>
          <label>Pincode<input value={vendorForm.pincode} onChange={(e) => updateVendor("pincode", e.target.value)} required /></label>
          <label>GST Number <small>(optional)</small><input value={vendorForm.gst_number} onChange={(e) => updateVendor("gst_number", e.target.value)} /></label>
          <label>Message<textarea rows="4" value={vendorForm.message} onChange={(e) => updateVendor("message", e.target.value)} placeholder="Tell us about your products..." /></label>
          {vendorError && <div className="form-error">{vendorError}</div>}
          {vendorMessage && <div className="form-success">{vendorMessage}</div>}
          <button type="submit" className="btn btn--primary" disabled={loading}>{loading ? "Sending..." : "Submit Vendor Request"}</button>
        </form>
      </section>
    </>
  );
}
