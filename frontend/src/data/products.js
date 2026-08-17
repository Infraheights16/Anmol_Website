import SixPack from "../assets/Six.png";
import TwelvePack from "../assets/Twelve.png";
import ThirtyPack from "../assets/Thirty.png";

/**
 * ANMOL PACKS
 * One egg, three pack sizes - as per the BIZ-BUZ design ("PICK YOUR PACK").
 *
 * PRICES ARE PLACEHOLDERS. Replace with the final list from the client
 * (see ANMOL_Backend_Requirements_Information_Checklist).
 * This shape is what the backend API will return later.
 */
export const packs = [
  {
    id: 1,
    slug: "anmol-six",
    name: "ANMOL SIX",
    eggCount: 6,
    packLabel: "6 Eggs",
    pitch: "Small pack. Big protein energy.",
    description:
      "Perfect for small families and single users. Convenient, cute and handy - all the freshness of a full tray, none of the leftovers.",
    tagColour: "#3b7fb5", // blue tag
    tagName: "Blue tag",
    image: SixPack,
    badge: null,
    inStock: true,
    price: 66,
    mrp: 78,
  },
  {
    id: 2,
    slug: "anmol-dozen",
    name: "ANMOL DOZEN",
    eggCount: 12,
    packLabel: "12 Eggs",
    pitch: "The everyday essential.",
    description:
      "Our most ordered pack. A dozen Class A eggs, hand-checked and hygienically packed - enough for a week of breakfasts without a second thought.",
    tagColour: "#2f7d32", // green tag
    tagName: "Green tag",
    image: TwelvePack,
    badge: "BEST SELLER",
    inStock: true,
    price: 125,
    mrp: 150,
  },
  {
    id: 3,
    slug: "anmol-30",
    name: "ANMOL 30",
    eggCount: 30,
    packLabel: "30 Eggs",
    pitch: "More eggs. Fewer restocks.",
    description:
      "The full crate. Built for big families, meal preppers and anyone who is tired of running out. Best value per egg.",
    tagColour: "#e0a72c", // yellow tag
    tagName: "Yellow tag",
    image: ThirtyPack,
    badge: "BEST VALUE",
    inStock: true,
    price: 299,
    mrp: 360,
  },
];

export const getPackBySlug = (slug) => packs.find((p) => p.slug === slug);

export const pricePerEgg = (pack) => (pack.price / pack.eggCount).toFixed(2);
