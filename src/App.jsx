import { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import Home from "./pages/Home.jsx";
import Collection from "./pages/Collection.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import AddressDetails from "./pages/AddressDetails.jsx";
import PaymentMethod from "./pages/PaymentMethod.jsx";
import Wishlist from "./pages/Wishlist.jsx";
import Login from "./pages/Login.jsx";
import Orders from "./pages/Orders.jsx";
import { authStorage } from "./api/client.js";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import NotFound from "./pages/NotFound.jsx";
import VendorLogin from "./pages/VendorLogin.jsx";
import VendorDashboard from "./pages/VendorDashboard.jsx";
import VendorProducts from "./pages/VendorProducts.jsx";
import VendorOrders from "./pages/VendorOrders.jsx";
import VendorProductAdd from "./pages/VendorProductAdd.jsx";
import VendorProductView from "./pages/VendorProductView.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";

const storage = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
};

export default function App() {
  const [cart, setCart] = useState(() => storage.get("fandom_cart", []));
  const [wishlist, setWishlist] = useState(() => storage.get("fandom_wishlist", []));
  const [auth, setAuth] = useState(() => authStorage.get());
  const location = useLocation();
  const isAuthPage = location.pathname === "/login" || location.pathname === "/vendor/login" || location.pathname === "/forgot-password";
  const user = auth?.user || null;

  useEffect(() => storage.set("fandom_cart", cart), [cart]);
  useEffect(() => storage.set("fandom_wishlist", wishlist), [wishlist]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const addToCart = (product, size = product.sizes?.[0] || "M") => {
    setCart((items) => {
      const found = items.find((item) => item.id === product.id && item.size === size);
      if (found) {
        return items.map((item) =>
          item.id === product.id && item.size === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...items, { ...product, size, quantity: 1 }];
    });
  };

  const updateQuantity = (id, size, quantity) => {
    if (quantity < 1) return;
    setCart((items) =>
      items.map((item) => (item.id === id && item.size === size ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (id, size) => {
    setCart((items) => items.filter((item) => !(item.id === id && item.size === size)));
  };

  const clearCart = () => setCart([]);

  const saveAuth = (data) => {
    authStorage.set(data);
    setAuth(data);
  };

  const logout = () => {
    authStorage.clear();
    setAuth(null);
  };

  const toggleWishlist = (product) => {
    setWishlist((items) => {
      const exists = items.some((item) => item.id === product.id);
      return exists ? items.filter((item) => item.id !== product.id) : [...items, product];
    });
  };

  const appProps = {
    cart,
    wishlist,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    user,
  };

  return (
    <>
      <ScrollToTop />
      {!isAuthPage && <Navbar cartCount={cartCount} wishlistCount={wishlist.length} user={user} logout={logout} />}
      <main className={isAuthPage ? "auth-main" : "site-main"}>
        <Routes>
          <Route path="/" element={<Home {...appProps} />} />
          <Route path="/home.html" element={<Navigate to="/" replace />} />
          <Route path="/shop" element={<Collection mode="all" {...appProps} />} />
          <Route path="/men" element={<Collection mode="men" {...appProps} />} />
          <Route path="/men.html" element={<Navigate to="/men" replace />} />
          <Route path="/women" element={<Collection mode="women" {...appProps} />} />
          <Route path="/women.html" element={<Navigate to="/women" replace />} />
          <Route path="/product/:id" element={<ProductDetails {...appProps} />} />
          <Route path="/product_view.html" element={<Navigate to="/product/dark-knight-hoodie" replace />} />
          <Route path="/product-detail" element={<Navigate to="/product/dark-knight-hoodie" replace />} />
          <Route path="/cart" element={<Cart {...appProps} />} />
          <Route path="/checkout" element={<Checkout {...appProps} />} />
          <Route path="/checkout/address" element={<AddressDetails {...appProps} />} />
          <Route path="/checkout/payment" element={<PaymentMethod {...appProps} />} />
          <Route path="/wishlist" element={<Wishlist {...appProps} />} />
          <Route path="/orders" element={<Orders user={user} />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login saveAuth={saveAuth} />} />
          <Route path="/vendor/login" element={<VendorLogin saveAuth={saveAuth} />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/vendor/dashboard" element={<VendorDashboard user={user} />} />
          <Route path="/vendor/products" element={<VendorProducts user={user} />} />
          <Route path="/vendor/products/add" element={<VendorProductAdd user={user} />} />
          <Route path="/vendor/products/:id" element={<VendorProductView user={user} />} />
          <Route path="/vendor/products/:id/edit" element={<VendorProductAdd user={user} />} />
          <Route path="/vendor/orders" element={<VendorOrders user={user} />} />
          <Route path="/login.html" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAuthPage && <Footer />}
    </>
  );
}
