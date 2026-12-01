// What to show in place of the packs while they load, or if they can't.
// Returns null once products are ready.

import { ORDER_PHONE, ORDER_PHONE_HREF } from "../config/shop";

function ProductsStatus({ loading, error, as: Tag = "p", className = "" }) {
  if (loading) {
    return (
      <Tag className={`products-status ${className}`} role="status">
        Loading packs&hellip;
      </Tag>
    );
  }

  if (error) {
    return (
      <Tag className={`products-status is-error ${className}`} role="alert">
        Our packs couldn&rsquo;t load right now. Please refresh, or call{" "}
        <a href={ORDER_PHONE_HREF}>{ORDER_PHONE}</a> to order.
      </Tag>
    );
  }

  return null;
}

export default ProductsStatus;
