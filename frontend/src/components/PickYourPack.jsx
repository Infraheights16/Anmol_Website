import { useCart } from "../context/CartContext";
import { useProducts } from "../hooks/useProducts";
import ProductsStatus from "./ProductsStatus";
import "../styles/PickYourPack.css";

const CartIcon = () => (
  <svg viewBox="0 0 24 24" className="pyp-cart" aria-hidden="true">
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);

function PickYourPack() {
  const { addItem } = useCart();
  const { products: packs, loading, error } = useProducts();

  return (
    <section className="pick-your-pack">
      <h2 className="pyp-heading">PICK YOUR PACK</h2>

      <ul className="pyp-grid">
        <ProductsStatus as="li" loading={loading} error={error} />

        {packs.map((pack) => (
          <li className="pyp-card" key={pack.id}>
            <div className="pyp-media">
              <img src={pack.image} alt={`Anmol ${pack.packLabel} pack`} />
            </div>

            <strong className="pyp-name">{pack.name}</strong>

            <span className="pyp-count">{pack.packLabel}</span>

            <span className="pyp-pitch">{pack.pitch}</span>

            <button
              type="button"
              className="pyp-buy"
              onClick={() => addItem(pack, 1)}
              disabled={!pack.inStock}
            >
              BUY NOW
              <CartIcon />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default PickYourPack;
