// Small text helpers used by the search queries.

// Search text goes into a RegExp. Escaping stops "(" or ".*" typed in the
// search box from being treated as regex syntax (or crashing the query).
export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// "Priya  Sharma-Jain" -> ["priya", "sharma", "jain"]
// Stored on every order (customer.nameWords) and indexed, so a search for
// "sha" can use the index with the anchored pattern /^sha/ on each word.
// A plain case-insensitive /sha/i on the full name can't use any index:
// MongoDB would read every order.
export function wordsOf(text: string): string[] {
  const words = text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return [...new Set(words)];
}
