import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/ProductCard.css";

function ProductCard({ product }) {
  const { addItem } = useCart();

  const cheapest = product.variants.reduce((a, b) =>
    a.price < b.price ? a : b
  );

  const discount = cheapest.mrp
    ? Math.round(((cheapest.mrp - cheapest.price) / cheapest.mrp) * 100)
    : 0;

  return (
    <article className={`product-card ${!product.inStock ? "is-oos" : ""}`}>
      <Link to={`/shop/${product.slug}`} className="product-card-media">
        <img src={product.image} alt={product.name} />

        {product.badge && (
          <span className="product-badge">{product.badge}</span>
        )}

        {!product.inStock && (
          <span className="product-oos-tag">OUT OF STOCK</span>
        )}
      </Link>

      <div className="product-card-body">
        <h3 className="product-card-title">
          <Link to={`/shop/${product.slug}`}>{product.name}</Link>
        </h3>

        <p className="product-card-tagline">{product.tagline}</p>

        <div className="product-card-price">
          <span className="price-from">from</span>
          <span className="price-current">&#8377;{cheapest.price}</span>

          {cheapest.mrp && (
            <>
              <span className="price-mrp">&#8377;{cheapest.mrp}</span>
              <span className="price-off">{discount}% OFF</span>
            </>
          )}
        </div>

        <p className="product-card-packs">
          {product.variants.map((v) => v.label.replace(/^(Tray|Crate) of /, "")).join(" · ")} eggs
        </p>

        <div className="product-card-actions">
          <button
            className="product-add-btn"
            disabled={!product.inStock}
            onClick={() => addItem(product, cheapest, 1)}
          >
            {product.inStock ? "ADD TO CART" : "NOTIFY ME"}
          </button>

          <Link to={`/shop/${product.slug}`} className="product-view-btn">
            VIEW
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
