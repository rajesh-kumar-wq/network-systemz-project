import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { api } from "../api/client.js";

export default function VendorProducts({ user }) {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");

  const loadProducts = () => api.vendorProducts().then(setProducts).catch((err) => setError(err.message));
  useEffect(() => { loadProducts(); }, []);

  if (!user) return <Navigate to="/vendor/login" replace />;
  if (user.role !== "vendor") return <Navigate to="/" replace />;

  const removeProduct = async (id) => {
    if (!confirm("Delete this product?")) return;
    await api.deleteVendorProduct(id);
    loadProducts();
  };

  return (
    <>
      <PageHero eyebrow="Vendor" title="My Products" text="View all vendor products. Add product and product view are separate pages." variant="shop" />
      <section className="page-shell section-space vendor-panel">
        {error && <div className="form-error">{error}</div>}
        <div className="vendor-head">
          <div>
            <span className="eyebrow">Products</span>
            <h2>Your Product List</h2>
          </div>
          <Link to="/vendor/products/add" className="btn btn--primary">Add Product</Link>
        </div>

        <div className="vendor-product-list">
          {products.map((product) => (
            <div className="vendor-product-row" key={product.id}>
              <div className="vendor-row-left">
                {product.image ? <img src={product.image} alt={product.title} /> : <div className="vendor-thumb-fallback">{product.badge || "NEW"}</div>}
                <div>
                  <strong>{product.title}</strong>
                  <span>{product.category} • {product.gender === "men" ? "Male" : "Women"} • {product.badge} • ₹{product.price} • Stock {product.stock}</span>
                </div>
              </div>
              <div>
                <Link to={`/vendor/products/${product.id}`}>View</Link>
                <Link to={`/vendor/products/${product.id}/edit`}>Edit</Link>
                <button type="button" onClick={() => removeProduct(product.id)}>Delete</button>
              </div>
            </div>
          ))}
          {products.length === 0 && <p>No products added yet.</p>}
        </div>
      </section>
    </>
  );
}
