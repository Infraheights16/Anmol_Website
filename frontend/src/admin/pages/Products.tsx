// Price, MRP, stock and visibility for each pack. One small form per pack.

import { useEffect, useState, type FormEvent } from "react";
import { useOutletContext } from "react-router-dom";
import { api, ApiError } from "../../api/client";
import type { Product } from "../../types/api";
import type { AdminOutletContext } from "../AdminLayout";
import { sentenceCase } from "../format";

// What the inputs hold: prices as typed text, so an empty box stays "".
interface ProductForm {
  price: string;
  mrp: string;
  inStock: boolean;
  isActive: boolean;
}

// Field name ("price", "mrp") -> words to show under it, from ApiError.details.
type FieldErrors = Partial<Record<string, string>>;

interface ProductCardProps {
  product: Product;
  handleError: AdminOutletContext["handleError"];
}

export default function Products() {
  const { handleError } = useOutletContext<AdminOutletContext>();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<{ products: Product[] }>("/admin/products")
      .then((d) => setProducts(d.products))
      .catch((err: unknown) => setError(handleError(err)));
  }, [handleError]);

  return (
    <div className="anm-page">
      <div>
        <h1 className="anm-title">Products</h1>
        <p className="anm-sub">
          Change prices and stock for the packs. New prices apply to new orders only; placed orders keep their price.
        </p>
      </div>

      {error && <p className="anm-alert">{error}</p>}
      {!products && !error && <p className="anm-dim">Loading…</p>}

      <div className="anm-product-grid">
        {products?.map((p) => (
          <ProductCard key={p.id} product={p} handleError={handleError} />
        ))}
      </div>

      <p className="anm-small">
        Whole rupees only. MRP must be at least the price. The website shows a change within about two minutes.
      </p>
    </div>
  );
}

function ProductCard({ product, handleError }: ProductCardProps) {
  // Inputs hold text while typing ("" or "12"); numbers are sent on save.
  const [form, setForm] = useState<ProductForm>(() => toForm(product));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof ProductForm>(key: K, value: ProductForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setMessage("");
  };

  const price = Number(form.price);
  const mrp = Number(form.mrp);
  const perEgg = price > 0 && product.eggCount ? (price / product.eggCount).toFixed(2) : null;
  const off = mrp > price && price > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setSaving(true);
    try {
      const d = await api.patch<{ product: Product }>(`/admin/products/${product.id}`, {
        price: form.price === "" ? null : Number(form.price),
        mrp: form.mrp === "" ? null : Number(form.mrp),
        inStock: form.inStock,
        isActive: form.isActive,
      });
      setForm(toForm(d.product));
      setErrors({});
      setMessage("Saved ✓");
    } catch (err: unknown) {
      const details = err instanceof ApiError ? err.details : undefined;
      setErrors(details || {});
      setMessage(details ? "" : handleError(err));
    } finally {
      setSaving(false);
    }
  }

  const sub = [product.packLabel, product.badge && sentenceCase(product.badge)].filter(Boolean).join(" · ");

  return (
    <form className="anm-card anm-product" onSubmit={save} noValidate>
      <div className="anm-product-img">
        <img src={product.image} alt={`${product.name} pack`} />
      </div>
      <div className="anm-product-head">
        <h2>{product.name}</h2>
        <span className="anm-cell-sub">{sub}</span>
      </div>

      <div className="anm-product-prices">
        <div className="anm-field">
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
          {errors.price && <p className="anm-field-error">{errors.price}</p>}
        </div>
        <div className="anm-field">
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
          {errors.mrp && <p className="anm-field-error">{errors.mrp}</p>}
        </div>
      </div>
      <p className="anm-cell-sub">
        {perEgg ? `₹${perEgg} per egg` : "—"}
        {off > 0 && ` · ${off}% off MRP`}
      </p>

      <label className="anm-check">
        <input type="checkbox" checked={form.inStock} onChange={(e) => set("inStock", e.target.checked)} /> In stock
      </label>
      {!form.inStock && <p className="anm-warn">Out of stock: the BUY button is greyed out on the website.</p>}

      <label className="anm-check">
        <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} /> Show on
        website
      </label>
      {!form.isActive && <p className="anm-warn">Hidden: customers can't see or order this pack.</p>}

      <button type="submit" className="anm-btn anm-btn--primary" disabled={saving}>
        {saving ? "Saving…" : "Save changes"}
      </button>
      {message && (
        <p className={message.startsWith("Saved") ? "anm-saved" : "anm-field-error"} role="status">
          {message}
        </p>
      )}
    </form>
  );
}

function toForm(p: Product): ProductForm {
  return {
    price: p.price == null ? "" : String(p.price),
    mrp: p.mrp == null ? "" : String(p.mrp),
    inStock: p.inStock,
    isActive: Boolean(p.isActive), // always sent by the admin list
  };
}
