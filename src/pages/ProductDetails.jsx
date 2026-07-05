import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { findProduct, products as staticProducts } from "../data/products.js";
import { api } from "../api/client.js";

export default function ProductDetails({ addToCart, toggleWishlist, wishlist }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState(staticProducts);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState("M");
  const [activeView, setActiveView] = useState("Front");

  useEffect(() => {
    setLoading(true);
    Promise.allSettled([api.getProduct(id), api.getProducts()]).then(([detail, list]) => {
      const nextProduct = detail.status === "fulfilled" ? detail.value : findProduct(id);
      const nextList = list.status === "fulfilled" ? list.value : staticProducts;
      setProduct(nextProduct || null);
      setAllProducts(nextList);
      setSelectedSize(nextProduct?.sizes?.[0] || "M");
      setLoading(false);
    });
  }, [id]);

  const related = useMemo(() => {
    if (!product) return [];
    return allProducts.filter((item) => item.id !== product.id && item.category === product.category).slice(0, 3);
  }, [product, allProducts]);

  if (loading) return <section className="not-found page-shell"><h1>Loading product...</h1></section>;

  if (!product) {
    return (
      <section className="not-found page-shell">
        <h1>Product not found</h1>
        <p>The product you are looking for is not available.</p>
        <Link className="btn btn--primary" to="/shop">Back to Shop</Link>
      </section>
    );
  }

  return (
    <>
      <section className="product-detail page-shell">
        <div className="product-gallery reveal-up">
          <div className="thumbnail-list">
            {["Front", "Back", "Detail", "Model"].map((view) => (
              <button key={view} type="button" className={`thumbnail ${activeView === view ? "active" : ""}`} onClick={() => setActiveView(view)}>{view}</button>
            ))}
          </div>
          {product.image ? (
            <div className="vendor-detail-image-wrap"><img className="vendor-detail-image" src={product.image} alt={product.title} /><small>{activeView} View</small></div>
          ) : (
            <div className={`product-art product-art--large product-art--${product.gradient || "naruto"}`}><span>{product.badge}</span><small>{activeView} View</small></div>
          )}
        </div>

        <div className="product-info reveal-up">
          <Link to={product.gender === "men" ? "/men" : "/women"} className="breadcrumb-link">
            {product.gender === "men" ? "Men" : "Women"} / {product.category}
          </Link>
          <h1>{product.title}</h1>
          <div className="detail-rating">★ {product.rating} rating • {product.tag}</div>
          <div className="detail-price">₹ {product.price}{product.oldPrice && <span>₹ {product.oldPrice}</span>}</div>
          <p>{product.description}</p>

          <div className="option-group">
            <div className="option-heading"><span>Select Size</span><button type="button">Size Guide</button></div>
            <div className="size-selector">
              {(product.sizes || ["M"]).map((size) => <button key={size} type="button" className={selectedSize === size ? "active" : ""} onClick={() => setSelectedSize(size)}>{size}</button>)}
            </div>
          </div>

          <div className="detail-actions">
            <button type="button" className="btn btn--primary" onClick={() => addToCart(product, selectedSize)}>Add to Cart</button>
            <button type="button" className={`btn btn--outline ${wishlist.some((item) => item.id === product.id) ? "btn--liked" : ""}`} onClick={() => toggleWishlist(product)}>♥ Wishlist</button>
          </div>

          <div className="detail-list">{(product.details || []).map((detail) => <span key={detail}>✓ {detail}</span>)}</div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="page-shell section-space">
          <div className="section-title section-title--center"><span className="eyebrow">Related Drops</span><h2>More From {product.category}</h2></div>
          <div className="product-grid product-grid--three">
            {related.map((item) => <ProductCard key={item.id} product={item} addToCart={addToCart} toggleWishlist={toggleWishlist} isWishlisted={wishlist.some((wish) => wish.id === item.id)} />)}
          </div>
        </section>
      )}
    </>
  );
}
