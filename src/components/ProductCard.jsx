import { Link } from "react-router-dom";

export default function ProductCard({ product, addToCart, toggleWishlist, isWishlisted }) {
  return (
    <article className="product-card reveal-up">
      <Link to={`/product/${product.id}`} className="product-card__media">
        {product.image ? (
          <img className="product-image" src={product.image} alt={product.title} />
        ) : (
          <div className={`product-art product-art--${product.gradient || "naruto"}`}>
            <span>{product.badge}</span>
          </div>
        )}
        <div className="product-card__quick">View Details</div>
        <span className="product-card__tag">{product.badge || product.tag}</span>
      </Link>
      <div className="product-card__body">
        <div className="product-card__meta">
          <span>{product.category}</span>
          <span>★ {product.rating}</span>
        </div>
        <Link to={`/product/${product.id}`} className="product-card__title">
          {product.title}
        </Link>
        <div className="product-card__bottom">
          <div className="price">
            ₹ {product.price}
            {product.oldPrice && <span>₹ {product.oldPrice}</span>}
          </div>
          <div className="card-actions">
            <button
              type="button"
              className={`heart ${isWishlisted ? "heart--active" : ""}`}
              onClick={() => toggleWishlist(product)}
              aria-label="Toggle wishlist"
            >
              ♥
            </button>
            <button type="button" className="mini-cart" onClick={() => addToCart(product)}>
              Add
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
