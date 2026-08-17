import { useCart } from "../context/CartContext";
import { pricePerEgg } from "../data/products";
import "../styles/PackCard.css";

function PackCard({ pack }) {
  const { addItem } = useCart();

  const discount = pack.mrp
    ? Math.round(((pack.mrp - pack.price) / pack.mrp) * 100)
    : 0;

  return (
    <article className={`pack-card ${!pack.inStock ? "is-oos" : ""}`}>
      <span className="pack-tag" style={{ backgroundColor: pack.tagColour }}>
        {pack.tagName}
      </span>

      {pack.badge && <span className="pack-badge">{pack.badge}</span>}

      <div className="pack-media">
        <img src={pack.image} alt={pack.name} />
      </div>

      <div className="pack-body">
        <h3 className="pack-name">{pack.name}</h3>

        <p className="pack-count">{pack.packLabel}</p>

        <p className="pack-pitch">{pack.pitch}</p>

        <div className="pack-price-row">
          <span className="pack-price">&#8377;{pack.price}</span>

          {pack.mrp && (
            <>
              <span className="pack-mrp">&#8377;{pack.mrp}</span>
              <span className="pack-off">{discount}% OFF</span>
            </>
          )}
        </div>

        <p className="pack-unit">&#8377;{pricePerEgg(pack)} per egg</p>

        <button
          className="pack-add-btn"
          disabled={!pack.inStock}
          onClick={() => addItem(pack, 1)}
        >
          {pack.inStock ? "ADD TO CART" : "OUT OF STOCK"}
        </button>
      </div>
    </article>
  );
}

export default PackCard;
