// What to show in place of the packs while they load, or if they can't.
// Returns null once products are ready.

const ORDER_PHONE = "+91 98765 43210";
const ORDER_PHONE_HREF = "tel:+919876543210";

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
