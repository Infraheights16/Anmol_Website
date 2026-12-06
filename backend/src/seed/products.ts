// Starting product catalogue. Loaded into MongoDB by `npm run seed`.
//
// PRICES ARE PLACEHOLDERS until the client confirms the final list
// (see ANMOL_Backend_Requirements_Information_Checklist). After launch,
// prices are changed in the admin panel, not here.

import type { ProductSeed } from "../repositories/productRepository";

export const seedProducts: ProductSeed[] = [
  {
    slug: "anmol-six",
    name: "ANMOL SIX",
    eggCount: 6,
    packLabel: "6 Eggs",
    pitch: "Small pack. Big protein energy.",
    description:
      "Perfect for small families and single users. Convenient, cute and handy - all the freshness of a full tray, none of the leftovers.",
    image: "/images/packs/anmol-six.webp",
    tagColour: "#3b7fb5",
    tagName: "Blue tag",
    badge: null,
    price: 66,
    mrp: 78,
    inStock: true,
    sortOrder: 1,
  },
  {
    slug: "anmol-dozen",
    name: "ANMOL DOZEN",
    eggCount: 12,
    packLabel: "12 Eggs",
    pitch: "The everyday essential.",
    description:
      "Our most ordered pack. A dozen Class A eggs, hand-checked and hygienically packed - enough for a week of breakfasts without a second thought.",
    image: "/images/packs/anmol-dozen.webp",
    tagColour: "#2f7d32",
    tagName: "Green tag",
    badge: "BEST SELLER",
    price: 125,
    mrp: 150,
    inStock: true,
    sortOrder: 2,
  },
  {
    slug: "anmol-30",
    name: "ANMOL 30",
    eggCount: 30,
    packLabel: "30 Eggs",
    pitch: "More eggs. Fewer restocks.",
    description:
      "The full crate. Built for big families, meal preppers and anyone who is tired of running out. Best value per egg.",
    image: "/images/packs/anmol-30.webp",
    tagColour: "#e0a72c",
    tagName: "Yellow tag",
    badge: "BEST VALUE",
    price: 299,
    mrp: 360,
    inStock: true,
    sortOrder: 3,
  },
];
