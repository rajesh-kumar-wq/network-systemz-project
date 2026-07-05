import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { api } from "../api/client.js";

export default function VendorDashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.vendorDashboard().then(setStats).catch((err) => setError(err.message));
  }, []);

  if (!user) return <Navigate to="/vendor/login" replace />;
  if (user.role !== "vendor") return <Navigate to="/" replace />;

  return (
    <>
      <PageHero eyebrow="Vendor" title="Vendor Dashboard" text="Manage products, track orders and view your store performance." variant="shop" />
      <section className="page-shell section-space vendor-panel">
        {error && <div className="form-error">{error}</div>}
        <div className="vendor-head">
          <div>
            <span className="eyebrow">{stats?.vendor?.shop_name || "Vendor Store"}</span>
            <h2>Welcome, {stats?.vendor?.owner_name || user.full_name}</h2>
          </div>
          <Link to="/vendor/products" className="btn btn--primary">Add / Manage Products</Link>
        </div>
        <div className="vendor-stats">
          <div><strong>{stats?.total_products ?? 0}</strong><span>Total Products</span></div>
          <div><strong>{stats?.active_products ?? 0}</strong><span>Active Products</span></div>
          <div><strong>{stats?.total_orders ?? 0}</strong><span>Orders</span></div>
          <div><strong>₹{stats?.total_sales ?? 0}</strong><span>Paid Sales</span></div>
        </div>
        <div className="vendor-actions-grid">
          <Link to="/vendor/products">Products</Link>
          <Link to="/vendor/orders">Orders</Link>
          <Link to="/shop">View Store</Link>
        </div>
      </section>
    </>
  );
}
