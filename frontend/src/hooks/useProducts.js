import { useEffect, useState } from "react";
import { api } from "../api/client";

// Fetched once per page load and shared: Home and Our Products both show
// the packs, and moving between them shouldn't refetch or flash a loader.
let cached = null;   // the products array once loaded
let inFlight = null; // the pending request, so two components share it

function loadProducts() {
  if (!inFlight) {
    inFlight = api
      .get("/products")
      .then((data) => (cached = data.products))
      .catch((err) => {
        inFlight = null; // let the next mount try again
        throw err;
      });
  }
  return inFlight;
}

/**
 * const { products, loading, error } = useProducts();
 *
 * products: [] until loaded, then the packs in display order.
 */
export function useProducts() {
  const [products, setProducts] = useState(cached ?? []);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (cached) return;

    let active = true; // ignore the answer if the component has unmounted
    loadProducts()
      .then((list) => active && setProducts(list))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  return { products, loading, error };
}
