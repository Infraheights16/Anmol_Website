import { useMemo, useState } from "react";
import { products } from "../data/products";
import ProductCard from "../components/ProductCard";
import "../styles/Shop.css";

const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
];

function lowestPrice(product) {
  return Math.min(...product.variants.map((v) => v.price));
}

function Shop() {
  const [sort, setSort] = useState("featured");
  const [inStockOnly, setInStockOnly] = useState(false);

  const visible = useMemo(() => {
    let list = [...products];

    if (inStockOnly) list = list.filter((p) => p.inStock);

    if (sort === "price-asc")
      list.sort((a, b) => lowestPrice(a) - lowestPrice(b));

    if (sort === "price-desc")
      list.sort((a, b) => lowestPrice(b) - lowestPrice(a));

    return list;
  }, [sort, inStockOnly]);

  return (
    <main className="shop-page">
      {/* ---------- PAGE HEADER ---------- */}
      <section className="shop-header">
        <p className="shop-eyebrow">Buy Anmol</p>

        <h1 className="shop-title">
          FRESH FROM THE FARM,
          <br />
          <span>DELIVERED TO YOUR DOOR.</span>
        </h1>

        <p className="shop-subtitle">
          Every tray is collected the same morning, hand-inspected and
          dispatched the same day. No cold storage, no middlemen.
        </p>
      </section>

      {/* ---------- TOOLBAR ---------- */}
      <section className="shop-toolbar">
        <span className="shop-count">
          {visible.length} {visible.length === 1 ? "product" : "products"}
        </span>

        <div className="shop-controls">
          <label className="shop-stock-toggle">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            In stock only
          </label>

          <label className="shop-sort">
            Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* ---------- GRID ---------- */}
      <section className="shop-grid">
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </section>

      {visible.length === 0 && (
        <p className="shop-empty">
          Nothing in stock right now — please check back tomorrow morning.
        </p>
      )}

      {/* ---------- TRUST STRIP ---------- */}
      <section className="shop-trust">
        <div className="shop-trust-item">
          <strong>SAME DAY DISPATCH</strong>
          <span>Ordered by 2 PM, out the same day</span>
        </div>
        <div className="shop-trust-item">
          <strong>HAND INSPECTED</strong>
          <span>Every egg checked before packing</span>
        </div>
        <div className="shop-trust-item">
          <strong>BREAKAGE REPLACED</strong>
          <span>Cracked on arrival? We replace it</span>
        </div>
      </section>
    </main>
  );
}

export default Shop;
