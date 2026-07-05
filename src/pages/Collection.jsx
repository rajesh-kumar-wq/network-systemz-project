import { useEffect, useMemo, useState } from "react";
import PageHero from "../components/PageHero.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { categories, products as staticProducts } from "../data/products.js";
import { api } from "../api/client.js";

const heroMap = {
  all: { eyebrow: "Full Store", title: "Shop All Fandom Fits", text: "Browse all premium fan merchandise with filtering, sorting and animated product cards.", variant: "dark" },
  men: { eyebrow: "Men's Collection", title: "Bold Fits For Fan Culture", text: "Hoodies, tees, bombers and layers designed for premium casual streetwear.", variant: "men" },
  women: { eyebrow: "Women's Collection", title: "Soft Power, Strong Graphics", text: "Oversized tees, crop tops, sweatshirts, co-ords and tote drops with premium styling.", variant: "women" },
};

export default function Collection({ mode = "all", addToCart, toggleWishlist, wishlist }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [search, setSearch] = useState("");
  const [apiProducts, setApiProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const hero = heroMap[mode] || heroMap.all;

  useEffect(() => {
    setLoading(true);
    api.getProducts()
      .then(setApiProducts)
      .catch(() => setApiProducts(staticProducts))
      .finally(() => setLoading(false));
  }, []);

  const allCategories = useMemo(() => {
    const list = new Set(categories);
    apiProducts.forEach((item) => item.category && list.add(item.category));
    return [...list];
  }, [apiProducts]);

  const visibleProducts = useMemo(() => {
    let list = apiProducts.filter((product) => mode === "all" || product.gender === mode);

    if (selectedCategory !== "All") list = list.filter((product) => product.category === selectedCategory);

    if (search.trim()) {
      const keyword = search.toLowerCase();
      list = list.filter((product) =>
        product.title?.toLowerCase().includes(keyword) ||
        product.category?.toLowerCase().includes(keyword) ||
        product.type?.toLowerCase().includes(keyword)
      );
    }

    return [...list].sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      if (sort === "rating") return b.rating - a.rating;
      return 0;
    });
  }, [apiProducts, mode, selectedCategory, search, sort]);

  return (
    <>
      <PageHero {...hero} />
      <section className="page-shell shop-section">
        <div className="shop-toolbar reveal-up">
          <div>
            <span className="results-count">{loading ? "Loading products..." : `Showing ${visibleProducts.length} Products`}</span>
            <h2>{mode === "all" ? "All Products" : mode === "men" ? "Men's Products" : "Women's Products"}</h2>
          </div>
          <div className="shop-controls">
            <input type="search" placeholder="Search products..." value={search} onChange={(event) => setSearch(event.target.value)} />
            <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)}>
              {allCategories.map((category) => <option key={category}>{category}</option>)}
            </select>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="featured">Sort: Featured</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="rating">Rating: High to Low</option>
            </select>
          </div>
        </div>

        {visibleProducts.length > 0 ? (
          <div className="product-grid product-grid--shop">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} addToCart={addToCart} toggleWishlist={toggleWishlist} isWishlisted={wishlist.some((item) => item.id === product.id)} />
            ))}
          </div>
        ) : <div className="no-results">No products found. Try another search or category.</div>}
      </section>
    </>
  );
}
