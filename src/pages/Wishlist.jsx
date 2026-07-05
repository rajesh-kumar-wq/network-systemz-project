import EmptyState from "../components/EmptyState.jsx";
import ProductCard from "../components/ProductCard.jsx";

export default function Wishlist({ wishlist, addToCart, toggleWishlist }) {
  if (wishlist.length === 0) {
    return <EmptyState title="Wishlist is empty" text="Tap the heart on any product to save it here." buttonText="Explore Products" />;
  }

  return (
    <section className="page-shell section-space">
      <div className="section-title section-title--center reveal-up">
        <span className="eyebrow">Saved Drops</span>
        <h1>Your Wishlist</h1>
        <p>Products you liked are saved here for fast access.</p>
      </div>
      <div className="product-grid product-grid--shop">
        {wishlist.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            addToCart={addToCart}
            toggleWishlist={toggleWishlist}
            isWishlisted
          />
        ))}
      </div>
    </section>
  );
}
