import { useCart } from "../context/CartContext";
import { packs } from "../data/products";
import "../styles/Products.css";

import heroImage from "../assets/OurProductMain.png";
/* PLACEHOLDER — the three packaging renders still need real art. */
import basketImage from "../assets/EggPic.png";

/* ---------------- icons ---------------- */

const IconSunField = () => (
  <svg viewBox="0 0 48 48" className="pp-icon">
    <circle cx="24" cy="18" r="7" />
    <path d="M24 4v4M24 28v3M10 18H6M42 18h-4M14 8l-3-3M34 8l3-3" />
    <path d="M6 34h36M10 40h28" />
  </svg>
);

const IconEgg = () => (
  <svg viewBox="0 0 48 48" className="pp-icon">
    <path d="M24 7c-7 8-11 15-11 21a11 11 0 0 0 22 0c0-6-4-13-11-21Z" />
  </svg>
);

const IconLeaves = () => (
  <svg viewBox="0 0 48 48" className="pp-icon">
    <path d="M24 40c-8 0-13-5-13-12 0-9 8-14 20-16 0 14-3 24-11 27" />
    <path d="M13 41c2-8 6-13 12-16" />
  </svg>
);

const IconShield = () => (
  <svg viewBox="0 0 48 48" className="pp-icon">
    <path d="M24 5l15 6v11c0 10-6.5 17-15 20-8.5-3-15-10-15-20V11l15-6Z" />
  </svg>
);

const IconRosette = () => (
  <svg viewBox="0 0 48 48" className="pp-icon">
    <path d="M24 4l4.4 3.5 5.6-.6 1.9 5.3 5 2.6-1.4 5.5 3.3 4.6-3.3 4.6 1.4 5.5-5 2.6-1.9 5.3-5.6-.6L24 45l-4.4-3.7-5.6.6-1.9-5.3-5-2.6 1.4-5.5L5.2 24l3.3-4.6-1.4-5.5 5-2.6 1.9-5.3 5.6.6L24 4Z" />
    <path d="M17.5 24.5l4.5 4.5 9-9.5" />
  </svg>
);

const IconHen = () => (
  <svg viewBox="0 0 48 48" className="pp-icon">
    <path d="M18 38c-6-4-7-12-2-17 5-5 12-5 17-1 5 4 6 11 2 16s-11 6-17 2Z" />
    <path d="M31 20c3-2.5 7-2 9.5 1M40.5 21L45 18M40.5 21l4.5 2" />
    <path d="M17 39l-2 5M25 41v5" />
  </svg>
);

const IconHeart = () => (
  <svg viewBox="0 0 48 48" className="pp-icon">
    <path d="M24 40S8 30 8 19a8.5 8.5 0 0 1 16-3 8.5 8.5 0 0 1 16 3c0 11-16 21-16 21Z" />
  </svg>
);

const CartIcon = () => (
  <svg viewBox="0 0 24 24" className="pp-cart">
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);

const TRUST = [
  { icon: <IconSunField />, label: ["FARM FRESH"] },
  { icon: <IconEgg />, label: ["HIGH IN PROTEIN"] },
  { icon: <IconLeaves />, label: ["NATURALLY", "NUTRITIOUS"] },
  { icon: <IconShield />, label: ["HYGIENICALLY", "PACKED"] },
  { icon: <IconRosette />, label: ["QUALITY CHECKED"] },
];

const PROMISES = [
  { icon: <IconSunField />, label: ["FARM FRESH", "EVERY MORNING"] },
  { icon: <IconHen />, label: ["ETHICALLY", "FARMED"] },
  { icon: <IconLeaves />, label: ["SUSTAINABLE", "PRACTICES"] },
  { icon: <IconHeart />, label: ["HAPPY HENS,", "BETTER EGGS"] },
];

function Products() {
  const { addItem } = useCart();

  return (
    <main className="products-page">

      {/* ==================== SCREEN 1 ==================== */}
      <section className="pp-screen pp-screen-one">

      {/* ================= HERO ================= */}
      <section className="pp-hero">
        {/* The photo carries its own soft left edge via a CSS mask, so it
            blends into the cream no matter where `contain` places it. */}
        <div
          className="pp-hero-art"
          style={{ backgroundImage: `url(${heroImage})` }}
        />

        <div className="pp-hero-copy">
          <h1>
            GOODNESS
            <br />
            <span>IN EVERY EGG.</span>
          </h1>

          <div className="pp-rule">
            <span />
            <svg viewBox="0 0 24 24" className="pp-rule-leaf">
              <path
                d="M21 3C13 3 5 6 5 13c0 4 3 7 7 7 7 0 9-8 9-17Z"
                fill="currentColor"
                stroke="none"
              />
            </svg>
          </div>

          <p>
            From our farm to your table &mdash;
            <br />
            farm fresh, nutritious and
            <br />
            hygienically packed eggs you
            <br />
            can trust, every single day.
          </p>
        </div>

      </section>

      {/* ================= 3 PACKS ================= */}
      <section className="pp-packs">
        {packs.map((pack) => (
          <article className="pp-pack" key={pack.id}>
            <h2 className="pp-pack-title">
              <i />
              {pack.eggCount} WHITE EGGS
              <i />
            </h2>

            <div className="pp-pack-media">
              <img src={pack.image} alt={`Anmol ${pack.packLabel} pack`} />
            </div>

            <button
              className="pp-buy"
              onClick={() => addItem(pack, 1)}
              disabled={!pack.inStock}
            >
              BUY NOW
              <CartIcon />
            </button>
          </article>
        ))}
      </section>

      </section>

      {/* ==================== SCREEN 2 ==================== */}
      <section className="pp-screen pp-screen-two">

      {/* ================= TRUST STRIP ================= */}
      <section className="pp-trust">
        <div className="pp-trust-items">
          {TRUST.map((t) => (
            <div className="pp-trust-item" key={t.label.join(" ")}>
              {t.icon}
              <span>
                {t.label.map((l, i) => (
                  <em key={l}>
                    {l}
                    {i < t.label.length - 1 && <br />}
                  </em>
                ))}
              </span>
            </div>
          ))}
        </div>

        <div className="pp-trust-photo">
          <img src={basketImage} alt="Basket of fresh Anmol eggs" />
        </div>
      </section>

      {/* ================= BOTTOM BAR ================= */}
      <section className="pp-bottom">
        <div className="pp-slogan">
          <svg viewBox="0 0 200 60" className="pp-slogan-art">
            <path d="M8 46h60M14 46V30l14-10 14 10v16" />
            <path d="M20 46V36h16v10" />
            <path d="M78 48h114M78 42h96M78 36h74" />
            <circle cx="52" cy="14" r="5" />
          </svg>

          <p>
            HAR SUBEH,
            <br />
            KUCH <span>ANMOL.</span>
          </p>
        </div>

        <div className="pp-promises">
          {PROMISES.map((p) => (
            <div className="pp-promise" key={p.label.join(" ")}>
              {p.icon}
              <span>
                {p.label.map((l, i) => (
                  <em key={l}>
                    {l}
                    {i < p.label.length - 1 && <br />}
                  </em>
                ))}
              </span>
            </div>
          ))}
        </div>

        <button className="pp-cta" onClick={() => addItem(packs[1], 1)}>
          BUY ANMOL EGGS
          <svg viewBox="0 0 24 24" className="pp-cta-arrow">
            <path d="M4 12h15M13 6l6 6-6 6" />
          </svg>
        </button>
      </section>

      </section>

    </main>
  );
}

export default Products;
