/* ═══════════════════════════════════════════════════════════════════════
   ⚠️  PLACEHOLDER CONTENT — NOT REAL CUSTOMER REVIEWS  ⚠️

   Every name, quote and number below came from the design mockup, not from
   a real customer. The client has already confirmed that the partner logos
   and the team photo in the same mockup were not real.

   Publishing invented reviews, invented star ratings, or an invented review
   count as if they were genuine is a consumer-protection problem, not just
   a content gap. This file MUST be replaced with real, permissioned reviews
   before the site goes public.

   Swap the contents here and the section updates itself - no component
   changes needed.
   ═══════════════════════════════════════════════════════════════════════ */

export const RATING = {
  score: "4.9",
  outOf: "5",
  basedOn: "1,200+ reviews",
};

export interface Testimonial {
  id: string;
  initials: string;
  name: string;
  place: string;
  stars: number;
  quote: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "neha-r",
    initials: "NR",
    name: "Neha R.",
    place: "Udaipur",
    stars: 5,
    quote: "The yolk is so rich and eggs are very fresh. My kids love them!",
  },
  {
    id: "chef-arjun",
    initials: "CA",
    name: "Chef Arjun",
    place: "Udaipur",
    stars: 5,
    quote:
      "We've been using Anmol Eggs in our cafe. Quality is always consistent.",
  },
  {
    id: "pooja-m",
    initials: "PM",
    name: "Pooja M.",
    place: "Udaipur",
    stars: 5,
    quote: "Best eggs we've ever had. You can see the difference!",
  },
];
