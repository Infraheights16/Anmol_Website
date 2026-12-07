import { Fragment } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import Footer from "../components/Footer";
import { useProducts } from "../hooks/useProducts";
import ProductsStatus from "../components/ProductsStatus";
import "../styles/Products.css";

import heroImage from "../assets/OurProductMain.webp";

/* Journey photos. Steps 1-2 reuse existing product/basket shots; 3-5 are
   the closest available stand-ins. The prototype's own photography
   (pack, wooden bowl, cracked yolk, pan, plated meal) should replace
   these when the client sends it. */
import packShot from "../assets/Twelve.webp";
import basketShot from "../assets/EggPic.webp";
import yolkBowlShot from "../assets/YolkReportEgg.webp";
import pureShot from "../assets/YolkHalf.webp";
import cookedShot from "../assets/FinalOml.webp";
import servedShot from "../assets/OmletteYolk.webp";
import basketImage from "../assets/OurProductFooter.webp";

/* ---------------- icons ---------------- */

const IconLeafPure = () => (
  <svg viewBox="0 0 24 24" className="pp-step-glyph" aria-hidden="true">
    <path d="M20 4C12 4 5 7.2 5 13.4A5.6 5.6 0 0 0 10.6 19C16.8 19 20 11.6 20 4Z" />
    <path d="M4.5 20.5c2.4-4.3 6-7.9 10.7-10.4" />
  </svg>
);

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

const IconBox = () => (
  <svg viewBox="0 0 24 24" className="pp-step-glyph">
    <path d="M12 3 3.5 7.2v9.6L12 21l8.5-4.2V7.2Z" />
    <path d="M3.5 7.2 12 11.4l8.5-4.2M12 11.4V21" />
  </svg>
);

const IconVan = () => (
  <svg viewBox="0 0 24 24" className="pp-step-glyph">
    <path d="M2 16V6h11v10" />
    <path d="M13 9.5h4l3.5 4V16H13" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </svg>
);

const IconCracked = () => (
  <svg viewBox="0 0 24 24" className="pp-step-glyph">
    <path d="M12 3c3.2 0 5.8 5 5.8 8.9A5.8 5.8 0 0 1 12 18a5.8 5.8 0 0 1-5.8-6.1C6.2 8 8.8 3 12 3Z" />
    <path d="M9 11.2l2-1.6 1.4 2 2.2-1.4" />
  </svg>
);

const IconPan = () => (
  <svg viewBox="0 0 24 24" className="pp-step-glyph">
    <ellipse cx="10" cy="13" rx="7" ry="5" />
    <path d="M17 13h5" />
    <circle cx="10" cy="13" r="1.9" />
  </svg>
);

const IconServe = () => (
  <svg viewBox="0 0 24 24" className="pp-step-glyph">
    <path d="M3.5 16h17" />
    <path d="M5.5 16a6.5 6.5 0 0 1 13 0" />
    <path d="M12 6.6V9.5" />
  </svg>
);

const ArrowCurve = () => (
  <svg viewBox="0 0 34 18" className="pp-arrow-glyph" aria-hidden="true">
    <path d="M2 13C8 3 22 3 30 9" />
    <path d="M25.5 9.5 30.5 9l-1.5 4.8" />
  </svg>
);

const PLATE_STEPS = [
  { icon: <IconBox />,     title: ["CAREFULLY", "PACKED"],        image: packShot,     alt: "Anmol egg pack" },
  { icon: <IconVan />,     title: ["FRESHLY", "DELIVERED"],       image: basketShot,   alt: "Basket of fresh eggs" },
  { icon: <IconCracked />, title: ["CRACKED", "WITH CARE"],       image: yolkBowlShot, alt: "Fresh yolk in a bowl" },
  { icon: <IconLeafPure />,title: ["PURE & NATURAL", "GOODNESS"], image: pureShot,     alt: "Bright natural yolk" },
  { icon: <IconPan />,     title: ["COOKED", "TO PERFECTION"],    image: cookedShot,   alt: "Eggs cooking in a pan" },
  { icon: <IconServe />,   title: ["SERVE HEALTH,", "SHARE HAPPINESS"], image: servedShot, alt: "Plated egg breakfast" },
];

const TRUST = [
  {
    icon: <IconSunField />,
    label: ["FARM FRESH"],
    body: "Laid by healthy hens on our trusted farms.",
  },
  {
    icon: <IconEgg />,
    label: ["HIGH IN PROTEIN"],
    body: "A natural source of high quality protein.",
  },
  {
    icon: <IconLeaves />,
    label: ["NATURALLY", "NUTRITIOUS"],
    body: "Essential nutrients for a healthy you.",
  },
  {
    icon: <IconShield />,
    label: ["HYGIENICALLY", "PACKED"],
    body: "Packed with care to ensure maximum hygiene.",
  },
  {
    icon: <IconRosette />,
    label: ["QUALITY CHECKED"],
    body: "Each egg is carefully checked for purity.",
  },
];

const PROMISES = [
  { icon: <IconSunField />, label: ["FARM FRESH", "EVERY MORNING"] },
  { icon: <IconHen />, label: ["ETHICALLY", "FARMED"] },
  { icon: <IconLeaves />, label: ["SUSTAINABLE", "PRACTICES"] },
  { icon: <IconHeart />, label: ["HAPPY HENS,", "BETTER EGGS"] },
];

function Products() {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { products: packs, loading, error } = useProducts();

  // The "BUY ANMOL EGGS" button adds the best seller (the dozen), found by
  // slug so it doesn't depend on display order.
  const featured = packs.find((p) => p.slug === "anmol-dozen") ?? packs[0];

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

          {/* phone-only: the mock puts a BUY ANMOL button under the hero
              copy. Hidden above 900px so the desktop hero is unchanged. */}
          <button className="pp-hero-cta" onClick={() => navigate("/cart")}>
            BUY ANMOL
            <CartIcon />
          </button>
        </div>

      </section>

      {/* ================= 3 PACKS ================= */}

      {/* phone-only heading; on desktop the packs need no label */}
      <h2 className="pp-packs-head">CHOOSE YOUR PACK</h2>

      <section className="pp-packs">
        <ProductsStatus loading={loading} error={error} />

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

            {/* phone-only: the mock shows a price on each card */}
            <p className="pp-pack-price">&#8377;{pack.price}.00</p>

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

      {/* ============ FROM OUR PACK TO YOUR PLATE ============ */}
      <section className="pp-plate">
        <div className="pp-plate-intro">
          <h2>
            FROM OUR PACK
            <span>TO YOUR PLATE</span>
          </h2>

          <span className="pp-plate-swash" aria-hidden="true" />

          <p>
            Carefully packed to protect, perfectly fresh to enjoy, made for
            your healthy lifestyle.
          </p>
        </div>

        <ol className="pp-plate-steps">
          {PLATE_STEPS.map((step, i) => (
            <Fragment key={step.title.join(" ")}>
              <li className="pp-step">
                <div className="pp-step-head">
                  <span className="pp-step-badge">{step.icon}</span>

                  <span className="pp-step-label">
                    {step.title.map((line) => (
                      <em key={line}>{line}</em>
                    ))}
                  </span>
                </div>

                <img className="pp-step-photo" src={step.image} alt={step.alt} />
              </li>

              {i < PLATE_STEPS.length - 1 && (
                <li className="pp-step-sep" aria-hidden="true">
                  <ArrowCurve />
                </li>
              )}
            </Fragment>
          ))}
        </ol>
      </section>

      {/* ================= TRUST STRIP ================= */}
      <section className="pp-trust">
        <div className="pp-trust-items">
          {TRUST.map((t) => (
            <div className="pp-trust-item" key={t.label.join(" ")}>
              {t.icon}

              <span className="pp-trust-text">
                <span className="pp-trust-title">
                  {t.label.map((l, i) => (
                    <em key={l}>
                      {l}
                      {i < t.label.length - 1 && <br />}
                    </em>
                  ))}
                </span>

                <span className="pp-trust-body">{t.body}</span>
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

        <button
          className="pp-cta"
          onClick={() => addItem(featured, 1)}
          disabled={!featured?.inStock}
        >
          BUY ANMOL EGGS
          <svg viewBox="0 0 24 24" className="pp-cta-arrow">
            <path d="M4 12h15M13 6l6 6-6 6" />
          </svg>
        </button>
      </section>

      </section>

      <Footer />

    </main>
  );
}

export default Products;
