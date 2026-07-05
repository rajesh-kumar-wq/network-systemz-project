import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import SectionTitle from "../components/SectionTitle.jsx";
import { featuredProductIds, products } from "../data/products.js";

const featured = products.filter((product) => featuredProductIds.includes(product.id));
const drops = [
  { value: "12+", label: "Fandom categories" },
  { value: "48h", label: "Fast dispatch" },
  { value: "4.8★", label: "Average rating" },
];

const fandoms = ["Marvel", "DC Comics", "Anime", "Wizarding World", "Star Wars", "TV Shows"];

export default function Home({ addToCart, toggleWishlist, wishlist }) {
  return (
    <>
      <section className="hero">
        <div className="hero__noise" />
        <div className="hero__marquee hero__marquee--top">
          <span>Premium Drops • Official Inspired Fits • Streetwear Energy •</span>
          <span>Premium Drops • Official Inspired Fits • Streetwear Energy •</span>
        </div>
        <div className="hero__inner page-shell">
          <div className="hero__copy reveal-up">
            <span className="eyebrow">Premium fandom streetwear</span>
            <h1>
              Wear Your <span>Obsession</span>
            </h1>
            <p>
              Official-inspired merchandise from Marvel, DC, Anime, Wizarding World, Star Wars and more — redesigned as a modern React store.
            </p>
            <div className="hero__actions">
              <Link className="btn btn--primary" to="/shop">Shop The Collection</Link>
              <Link className="btn btn--ghost" to="/men">Explore Men</Link>
            </div>
          </div>
          <div className="hero__visual reveal-scale">
            <div className="hero-card hero-card--main">
              <span>FANDOM</span>
              <strong>DROP 2026</strong>
              <small>Limited edition oversized fits</small>
            </div>
            <div className="floating-pill floating-pill--one">Anime</div>
            <div className="floating-pill floating-pill--two">Marvel</div>
            <div className="floating-pill floating-pill--three">DC</div>
          </div>
        </div>
      </section>

      <section className="stats-strip page-shell">
        {drops.map((item) => (
          <div key={item.label} className="stat-card reveal-up">
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </section>

      <section className="page-shell section-space">
        <SectionTitle
          eyebrow="Choose Your Side"
          title="Select Your Style"
          text="Shop curated collections built for daily streetwear, fan conventions, campus fits, and weekend looks."
        />
        <div className="gender-split">
          <Link to="/men" className="gender-card gender-card--men reveal-up">
            <div className="gender-card__word1">MEN</div>
            <div>
              <span>Streetwear ready</span>
              <h3>Men's Collection</h3>
              <p>Hoodies, oversized tees, bombers and anime layers.</p>
            </div>
          </Link>
          <Link to="/women" className="gender-card gender-card--women reveal-up">
            <div className="gender-card__word2">WOMEN</div>
            <div>
              <span>Premium casuals</span>
              <h3>Women's Collection</h3>
              <p>Crop tops, sweatshirts, co-ords, tees and tote drops.</p>
            </div>
          </Link>
        </div>
      </section>

      <section className="dark-band section-space">
        <div className="page-shell fandom-row">
          {fandoms.map((item) => <span key={item}>{item}</span>)}
        </div>
      </section>

      <section className="page-shell section-space">
        <SectionTitle
          eyebrow="Trending Now"
          title="Fan-Favorite Drops"
          text="A richer product section with wishlist, cart action, ratings and animated cards."
        />
        <div className="product-grid">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              addToCart={addToCart}
              toggleWishlist={toggleWishlist}
              isWishlisted={wishlist.some((item) => item.id === product.id)}
            />
          ))}
        </div>
      </section>

      <section className="story-panel page-shell section-space">
        <div className="story-panel__card reveal-up">
          <span className="eyebrow">New Page Added</span>
          <h2>Built Like A Real Store</h2>
          <p>
            This upgraded React version includes full routes, reusable product data, responsive layout, filterable shop pages, cart page, wishlist page, login/signup UI, contact page and about page.
          </p>
          <Link className="btn btn--dark" to="/about">Read About Us</Link>
        </div>
      </section>
    </>
  );
}
