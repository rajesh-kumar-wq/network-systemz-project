import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { api } from "../api/client.js";

const categoryOptions = ["DC Comics", "Marvel", "Anime", "Wizarding World", "Star Wars", "TV Shows"];
const genderOptions = ["men", "women"];
const badgeOptions = ["New", "Hot", "Limited"];
const typeOptions = ["T-Shirt", "Oversized Tee", "Hoodie", "Sweatshirt", "Jacket", "Crop Top", "Co-ord", "Tote"];

const emptyForm = {
  title: "",
  category: "Anime",
  gender: "men",
  type: "T-Shirt",
  price: "",
  oldPrice: "",
  tag: "New Drop",
  badge: "New",
  image: "",
  gradient: "naruto",
  description: "",
  sizes: "S,M,L,XL",
  stock: "50",
  is_active: true,
};

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function VendorProductAdd({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const isEdit = Boolean(id);

  useEffect(() => {
    if (!isEdit) return;
    api.vendorProducts()
      .then((items) => {
        const product = items.find((item) => item.id === id);
        if (!product) throw new Error("Product not found");
        setForm({
          title: product.title || "",
          category: product.category || "Anime",
          gender: product.gender || "men",
          type: product.type || "T-Shirt",
          price: product.price || "",
          oldPrice: product.oldPrice || "",
          tag: product.tag || "New Drop",
          badge: product.badge || "New",
          image: product.image || "",
          gradient: product.gradient || "naruto",
          description: product.description || "",
          sizes: Array.isArray(product.sizes) ? product.sizes.join(",") : "S,M,L,XL",
          stock: product.stock || "50",
          is_active: product.is_active ?? true,
        });
      })
      .catch((err) => setError(err.message));
  }, [id, isEdit]);

  if (!user) return <Navigate to="/vendor/login" replace />;
  if (user.role !== "vendor") return <Navigate to="/" replace />;

  const update = (field, value) => setForm((data) => ({ ...data, [field]: value }));

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const image = await fileToBase64(file);
    update("image", image);
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const payload = {
      ...form,
      price: Number(form.price),
      oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
      stock: Number(form.stock),
      sizes: form.sizes.split(",").map((item) => item.trim()).filter(Boolean),
      details: form.description ? [form.description, "Vendor listed product", "Quality checked"] : ["Vendor listed product"],
    };

    try {
      if (isEdit) {
        await api.updateVendorProduct(id, payload);
        setMessage("Product updated successfully.");
      } else {
        await api.createVendorProduct(payload);
        setMessage("Product added successfully. Now it will show in dashboard and shop.");
        setForm(emptyForm);
      }
      setTimeout(() => navigate("/vendor/products"), 700);
    } catch (err) {
      setError(err.message || "Product save failed");
    }
  };

  return (
    <>
      <PageHero eyebrow="Vendor" title={isEdit ? "Edit Product" : "Add Product"} text="Create a product with image, category, gender and badge dropdowns." variant="shop" />
      <section className="page-shell section-space vendor-products-layout">
        <form className="contact-form reveal-up" onSubmit={submit}>
          <h2>{isEdit ? "Edit Product" : "Add New Product"}</h2>
          <label>Product Name<input value={form.title} onChange={(e) => update("title", e.target.value)} required /></label>
          <label>Category<select value={form.category} onChange={(e) => update("category", e.target.value)}>{categoryOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Gender<select value={form.gender} onChange={(e) => update("gender", e.target.value)}><option value="men">Male</option><option value="women">Women</option></select></label>
          <label>Product Type<select value={form.type} onChange={(e) => update("type", e.target.value)}>{typeOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Badge<select value={form.badge} onChange={(e) => update("badge", e.target.value)}>{badgeOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Product Image<input type="file" accept="image/*" onChange={uploadImage} /></label>
          <label>Price<input type="number" value={form.price} onChange={(e) => update("price", e.target.value)} required /></label>
          <label>Old Price<input type="number" value={form.oldPrice} onChange={(e) => update("oldPrice", e.target.value)} /></label>
          <label>Sizes<input value={form.sizes} onChange={(e) => update("sizes", e.target.value)} placeholder="S,M,L,XL" /></label>
          <label>Stock<input type="number" value={form.stock} onChange={(e) => update("stock", e.target.value)} /></label>
          <label>Description<textarea rows="4" value={form.description} onChange={(e) => update("description", e.target.value)} /></label>
          <label className="checkbox-line"><input type="checkbox" checked={form.is_active} onChange={(e) => update("is_active", e.target.checked)} /> Active Product</label>
          {error && <div className="form-error">{error}</div>}
          {message && <div className="form-success">{message}</div>}
          <button className="btn btn--primary" type="submit">{isEdit ? "Update Product" : "Add Product"}</button>
          <Link className="btn btn--ghost" to="/vendor/products">Back</Link>
        </form>

        <div className="vendor-preview-card">
          <h2>Preview</h2>
          <div className="product-card">
            <div className="product-card__media">
              {form.image ? <img className="product-image" src={form.image} alt={form.title || "Product preview"} /> : <div className="product-art product-art--naruto"><span>{form.badge}</span></div>}
              <span className="product-card__tag">{form.badge}</span>
            </div>
            <div className="product-card__body">
              <div className="product-card__meta"><span>{form.category}</span><span>{form.gender === "men" ? "Male" : "Women"}</span></div>
              <strong className="product-card__title">{form.title || "Product name"}</strong>
              <div className="price">₹ {form.price || 0}{form.oldPrice && <span>₹ {form.oldPrice}</span>}</div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
