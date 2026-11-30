// Price, MRP, stock and visibility for each pack. One small form per pack.

import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { api } from "../../api/client";
import { sentenceCase } from "../format";

export default function Products() {
  const { handleError } = useOutletContext();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/products")
      .then((d) => setProducts(d.products))
      .catch((err) => setError(handleError(err)));
  }, [handleError]);

  return (
    <div className="ad-page">
      <div>
        <h1 className="ad-title">Products</h1>
        <p className="ad-sub">
          Change prices and stock for the packs. New prices apply to new orders only; placed orders keep their price.
        </p>
      </div>

      {error && <p className="ad-alert">{error}</p>}
      {!products && !error && <p className="ad-dim">Loading…</p>}

      <div className="ad-product-grid">
        {products?.map((p) => (
          <ProductCard key={p.id} product={p} handleError={handleError} />
        ))}
      </div>

      <p className="ad-small">
        Whole rupees only. MRP must be at least the price. The website shows a change within about a minute.
      </p>
    </div>
  );
}

function ProductCard({ product, handleError }) {
  // Inputs hold text while typing ("" or "12"); numbers are sent on save.
  const [form, setForm] = useState(() => toForm(product));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setMessage("");
  };

  const price = Number(form.price);
  const mrp = Number(form.mrp);
  const perEgg = price > 0 && product.eggCount ? (price / product.eggCount).toFixed(2) : null;
  const off = mrp > price && price > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;

  async function save(e) {
    e.preventDefault();
    setMessage("");
    setSaving(true);
    try {
      const d = await api.patch(`/admin/products/${product.id}`, {
        price: form.price === "" ? null : Number(form.price),
        mrp: form.mrp === "" ? null : Number(form.mrp),
        inStock: form.inStock,
        isActive: form.isActive,
      });
      setForm(toForm(d.product));
      setErrors({});
      setMessage("Saved ✓");
    } catch (err) {
      setErrors(err.details || {});
      setMessage(err.details ? "" : handleError(err));
    } finally {
      setSaving(false);
    }
  }

  const sub = [product.packLabel, product.badge && sentenceCase(product.badge)].filter(Boolean).join(" · ");

  return (
    <form className="ad-card ad-product" onSubmit={save} noValidate>
      <div className="ad-product-img">
        <img src={product.image} alt={`${product.name} pack`} />
      </div>
      <div className="ad-product-head">
        <h2>{product.name}</h2>
        <span className="ad-cell-sub">{sub}</span>
      </div>

      <div className="ad-product-prices">
        <div className="ad-field">
          <label htmlFor={`${product.id}-price`}>Price (₹)</label>
          <input
            id={`${product.id}-price`}
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={form.price}
            aria-invalid={Boolean(errors.price)}
            onChange={(e) => set("price", e.target.value)}
          />
          {errors.price && <p className="ad-field-error">{errors.price}</p>}
        </div>
        <div className="ad-field">
          <label htmlFor={`${product.id}-mrp`}>MRP (₹)</label>
          <input
            id={`${product.id}-mrp`}
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={form.mrp}
            aria-invalid={Boolean(errors.mrp)}
            onChange={(e) => set("mrp", e.target.value)}
          />
          {errors.mrp && <p className="ad-field-error">{errors.mrp}</p>}
        </div>
      </div>
      <p className="ad-cell-sub">
        {perEgg ? `₹${perEgg} per egg` : "—"}
        {off > 0 && ` · ${off}% off MRP`}
      </p>

      <label className="ad-check">
        <input type="checkbox" checked={form.inStock} onChange={(e) => set("inStock", e.target.checked)} /> In stock
      </label>
      {!form.inStock && <p className="ad-warn">Out of stock: the BUY button is greyed out on the website.</p>}

      <label className="ad-check">
        <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} /> Show on
        website
      </label>
      {!form.isActive && <p className="ad-warn">Hidden: customers can't see or order this pack.</p>}

      <button type="submit" className="ad-btn ad-btn--primary" disabled={saving}>
        {saving ? "Saving…" : "Save changes"}
      </button>
      {message && (
        <p className={message.startsWith("Saved") ? "ad-saved" : "ad-field-error"} role="status">
          {message}
        </p>
      )}
    </form>
  );
}

function toForm(p) {
  return {
    price: p.price ?? "",
    mrp: p.mrp ?? "",
    inStock: p.inStock,
    isActive: p.isActive,
  };
}
