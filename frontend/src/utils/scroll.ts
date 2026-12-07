// Scrolling back to the top of the page.
//
// Moving to ANOTHER page already starts at the top (App.tsx). But a link to
// the page you're already on (e.g. "Contact Us" in the footer while on the
// Contact page) isn't a page change, so nothing happened and the visitor
// stayed at the bottom. Links call this when they point at the current page.
//
// On phones the window scrolls; on desktop each page scrolls inside its own
// box (the site locks the window for its snap-scroll layout), so both are reset.

export function scrollPageToTop(): void {
  window.scrollTo({ top: 0, behavior: "smooth" });
  for (const el of document.querySelectorAll<HTMLElement>("main, main *, #root > div, #root > div > *")) {
    if (el.scrollTop > 0) el.scrollTo({ top: 0, behavior: "smooth" });
  }
}

/** For a link's onClick: scroll to the top if it points at the page we're on. */
export function topIfSamePage(path: string): void {
  if (window.location.pathname === path) scrollPageToTop();
}
