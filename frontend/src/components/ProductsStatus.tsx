// What to show in place of the packs while they load, or if they can't.
// Returns null once products are ready.

import { useContact } from "../hooks/useSettings";

interface ProductsStatusProps {
  loading: boolean;
  error: Error | null;
  /** "li" when it sits inside a list of packs. */
  as?: "p" | "li";
  className?: string;
}

function ProductsStatus({ loading, error, as: Tag = "p", className = "" }: ProductsStatusProps) {
  const contact = useContact();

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
        <a href={contact.phoneHref}>{contact.phone}</a> to order.
      </Tag>
    );
  }

  return null;
}

export default ProductsStatus;
