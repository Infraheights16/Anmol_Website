/* ═══════════════════════════════════════════════════════════════════════
   ⚠️  UNVERIFIED FIGURES — DO NOT PUBLISH AS-IS  ⚠️

   "3 MILLION+ EGGS DAILY" alongside "20,000+ HAPPY HENS" is arithmetically
   impossible. A hen lays at most one egg per day, so 20,000 hens produce at
   most 20,000 eggs daily. The figure is ~150x too high.

   It most likely lost its unit and should read "3 MILLION+ EGGS A YEAR"
   (20,000 hens x ~300 eggs/year is roughly 6 million, so even that is
   conservative). Every number below needs the client to confirm it before
   launch - these came from the design mock, not from the business.
   ═══════════════════════════════════════════════════════════════════════ */

export type StatId = "hens" | "eggs" | "families" | "retail" | "years";

export interface Stat {
  id: StatId;
  value: string;
  label: string[];
}

export const STATS: Stat[] = [
  { id: "hens",     value: "20,000+",    label: ["HAPPY HENS"] },
  { id: "eggs",     value: "3 MILLION+", label: ["EGGS DAILY"] },
  { id: "families", value: "1,000+",     label: ["HAPPY FAMILIES"] },
  { id: "retail",   value: "250+",       label: ["RETAIL PARTNERS"] },
  { id: "years",    value: "10+",        label: ["YEARS OF TRUST"] },
];
