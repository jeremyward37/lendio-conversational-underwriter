import type { Industry } from "../state/types";

const industryKeywords: Record<Industry, string[]> = {
  restaurant: ["restaurant", "café", "cafe", "food truck", "bar", "diner", "bakery", "kitchen"],
  retail: ["store", "shop", "boutique", "retail"],
  construction: [
    "construction",
    "contractor",
    "remodel",
    "build",
    "framing",
    "concrete",
    "roofing",
  ],
  trades: ["plumber", "electrician", "hvac", "landscaping", "lawn", "cleaning", "pest"],
  professional: [
    "consulting",
    "law",
    "accounting",
    "agency",
    "design",
    "marketing",
    "advisory",
  ],
  healthcare: ["clinic", "dental", "medical", "therapy", "chiropractic", "veterinary"],
  manufacturing: ["manufacturing", "fabrication", "machining", "assembly"],
  trucking: ["trucking", "logistics", "delivery", "freight", "moving"],
  auto: ["auto repair", "mechanic", "body shop", "tire", "detail", "car detail"],
  other: [],
};

export function classifyIndustry(description: string): Industry {
  const text = description.toLowerCase();
  // Search in priority order, first match wins. We check the more-specific industries
  // (auto, trucking, healthcare) before broader buckets like trades, so e.g.
  // "mobile car detailing and exterior cleaning" lands in auto rather than trades.
  const order: Industry[] = [
    "restaurant",
    "retail",
    "construction",
    "auto",
    "trucking",
    "healthcare",
    "manufacturing",
    "professional",
    "trades",
  ];
  for (const industry of order) {
    const kws = industryKeywords[industry];
    if (kws.some((kw) => text.includes(kw))) return industry;
  }
  return "other";
}

const commercialTokens = [
  " suite",
  " ste",
  " #",
  "blvd",
  "industrial",
  "commerce",
  "pkwy",
  "parkway",
  "plaza",
];

export function looksCommercial(address: string): boolean {
  const a = " " + address.toLowerCase() + " ";
  return commercialTokens.some((t) => a.includes(t));
}
