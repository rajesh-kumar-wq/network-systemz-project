import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { api } from "../api/client.js";

export default function VendorProductView({ user }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.vendorProducts()
      .then((items) => setProduct(items.find((item) => item.id === id) || null))
      .catch((err) => setError(err.message));
  }, [id]);

  if (!user) return <Navigate to="/vendor/login" replace />;
  if (user.role !== "vendor") return <Navigate to="/" replace />;

  return (
    <>
      <PageHero eyebrow="Vendor" title="Product View" text="Separate page to view one vendor product details." variant="shop" />
      <section className="page-shell section-space product-detail">
        {error && <div className="form-error">{error}</div>}
        {!product && !error && <p>Product not found.</p>}
        {product && (
          <>
            <div className="product-gallery reveal-up">
              {product.image ? <img className="vendor-detail-image" src={product.image} alt={product.title} /> : <div className={`product-art product-art--large product-art--${product.gradient || "naruto"}`}><span>{product.badge}</span></div>}
            </div>
            <div className="product-info reveal-up">
              <span className="breadcrumb-link">{product.gender === "men" ? "Male" : "Women"} / {product.category}</span>
              <h1>{product.title}</h1>
              <div className="detail-rating">Badge: {product.badge} • Stock: {product.stock}</div>
              <div className="detail-price">₹ {product.price}{product.oldPrice && <span>₹ {product.oldPrice}</span>}</div>
              <p>{product.description}</p>
              <div className="detail-list">
                <span>✓ Type: {product.type}</span>
                <span>✓ Sizes: {Array.isArray(product.sizes) ? product.sizes.join(", ") : "-"}</span>
                <span>✓ Status: {product.is_active ? "Active" : "Inactive"}</span>
              </div>
              <div className="detail-actions">
                <Link className="btn btn--primary" to={`/vendor/products/${product.id}/edit`}>Edit Product</Link>
                <Link className="btn btn--outline" to="/vendor/products">Back to Products</Link>
              </div>
            </div>
          </>
        )}
      </section>
    </>
  );
}
