import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { Product } from "../types/api";

// Fetched once per page load and shared: Home and Our Products both show
// the packs, and moving between them shouldn't refetch or flash a loader.
let cached: Product[] | null = null; // the products array once loaded
let inFlight: Promise<Product[]> | null = null; // the pending request, so two components share it

function loadProducts(): Promise<Product[]> {
  if (!inFlight) {
    inFlight = api
      .get<{ products: Product[] }>("/products")
      .then((data) => (cached = data.products))
      .catch((err: unknown) => {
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
  const [products, setProducts] = useState<Product[]>(cached ?? []);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (cached) return;

    let active = true; // ignore the answer if the component has unmounted
    loadProducts()
      .then((list) => active && setProducts(list))
      .catch((err: Error) => active && setError(err))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  return { products, loading, error };
}
