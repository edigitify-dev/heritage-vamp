import { products as base } from "@/lib/products";

export const rupee = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

/* ---------- options a customer can choose ---------- */
export const MOUNTS = ["Inside frame", "Outside frame"] as const;
export const OPERATIONS = ["Manual", "Motorised"] as const;
export const COLOURS = [
  { name: "Ivory", hex: "#efe9dc" },
  { name: "Beige", hex: "#d6c7ad" },
  { name: "Grey", hex: "#9a9a96" },
  { name: "Charcoal", hex: "#3a3a38" },
] as const;

export const SIZE = { min: 30, max: 400 }; // cm, both width and height
export const MIN_AREA_SQFT = 6; // smaller windows are charged as this size
export const MOTOR_ADDON = 6500; // per blind  (TODO: placeholder)

/* ---------- filter vocabulary ---------- */
export const LIGHTS = ["Adjustable light", "Light filtering"] as const;
export const ROOMS = ["Living spaces", "Bedrooms", "Workspaces", "Hospitality"] as const;
export const FEATURES = ["Easy to clean", "Thermal insulation", "Natural material", "Suits wide windows"] as const;
export const PRICE_BANDS = [
  { id: "u2", label: "Under ₹2,000", min: 0, max: 2000 },
  { id: "2-3", label: "₹2,000 – ₹3,000", min: 2000, max: 3000 },
  { id: "3-5", label: "₹3,000 – ₹5,000", min: 3000, max: 5000 },
  { id: "5p", label: "₹5,000 & above", min: 5000, max: Infinity },
] as const;

export type Light = (typeof LIGHTS)[number];
export type Room = (typeof ROOMS)[number];
export type Feature = (typeof FEATURES)[number];

/*
 * TODO: PLACEHOLDER CATALOGUE DATA — rates, materials, rooms and features below are
 * sensible defaults, not facts about your stock. Check each line against your real range.
 * rate = ₹ per sq ft.
 */
type Meta = {
  rate: number;
  light: Light;
  rooms: Room[];
  features: Feature[];
  material: string;
  highlights: string[];
  care: string;
};

const META: Record<string, Meta> = {
  "zebra-blinds": {
    rate: 280, light: "Adjustable light", rooms: ["Living spaces", "Bedrooms", "Workspaces"], features: ["Easy to clean"],
    material: "Woven fabric with alternating sheer and solid bands",
    highlights: ["Slide the bands to move between daylight and privacy", "Clean, modern look", "Made to your exact window size"],
    care: "Dust regularly with a soft cloth or a vacuum brush attachment. Spot clean with a damp cloth; avoid harsh chemicals.",
  },
  "roller-blinds": {
    rate: 220, light: "Light filtering", rooms: ["Living spaces", "Bedrooms", "Workspaces", "Hospitality"], features: ["Easy to clean"],
    material: "Single-panel fabric",
    highlights: ["One clean panel that disappears when raised", "Slim fit inside or outside the frame", "Made to your exact window size"],
    care: "Dust regularly with a soft cloth or a vacuum brush attachment. Spot clean with a damp cloth; avoid harsh chemicals.",
  },
  "wooden-blinds": {
    rate: 450, light: "Adjustable light", rooms: ["Living spaces", "Bedrooms", "Workspaces"], features: ["Natural material"],
    material: "Timber slats",
    highlights: ["Tilt the slats to steer light and privacy", "The warmth of real timber", "Made to your exact window size"],
    care: "Dust slats with a soft cloth or feather duster. Wipe with a lightly damp cloth and dry straight away; keep away from standing moisture.",
  },
  "roman-blinds": {
    rate: 520, light: "Light filtering", rooms: ["Living spaces", "Bedrooms", "Hospitality"], features: ["Natural material"],
    material: "Soft fabric with sewn folds",
    highlights: ["Gathers into soft, even folds when raised", "A tailored look for living and dining rooms", "Made to your exact window size"],
    care: "Vacuum gently with a brush attachment. Spot clean only; do not soak the fabric.",
  },
  "vertical-blinds": {
    rate: 200, light: "Adjustable light", rooms: ["Living spaces", "Workspaces", "Hospitality"], features: ["Easy to clean", "Suits wide windows"],
    material: "Fabric vanes",
    highlights: ["Suited to wide windows and sliding doors", "Rotate the vanes to control light", "Made to your exact window size"],
    care: "Dust vanes regularly with a soft cloth. Spot clean with a damp cloth; avoid harsh chemicals.",
  },
  "honeycomb-blinds": {
    rate: 380, light: "Light filtering", rooms: ["Bedrooms", "Living spaces", "Workspaces"], features: ["Thermal insulation"],
    material: "Cellular (honeycomb) fabric",
    highlights: ["Cells trap a layer of air at the window", "Soft, diffused daylight", "Made to your exact window size"],
    care: "Dust with a soft cloth or a vacuum brush attachment on low suction. Spot clean only.",
  },
  "triple-shade-blinds": {
    rate: 420, light: "Light filtering", rooms: ["Living spaces", "Bedrooms", "Workspaces"], features: ["Easy to clean"],
    material: "Layered fabric with vanes",
    highlights: ["Layered vanes soften daylight", "Smooth, even light across the room", "Made to your exact window size"],
    care: "Dust regularly with a soft cloth or a vacuum brush attachment. Spot clean with a damp cloth.",
  },
  "motorised-blinds": {
    rate: 450, light: "Adjustable light", rooms: ["Living spaces", "Bedrooms", "Workspaces", "Hospitality"], features: ["Suits wide windows"],
    material: "Fabric blind with a motor",
    highlights: ["Raise and lower without cords", "Handy for tall or hard-to-reach windows", "Made to your exact window size"],
    care: "Dust the fabric with a soft cloth. Keep the motor dry and do not open it; ask our team for any servicing.",
  },
};

export type ShopProduct = {
  slug: string;
  name: string;
  image: string; // file name in /public/images, without extension
  text: string;
  rate: number;
  operations: readonly ("Manual" | "Motorised")[];
  light: Light;
  rooms: Room[];
  features: Feature[];
  material: string;
  highlights: string[];
  care: string;
  gallery: string[]; // image names; first is the product shot
};

export const shopProducts: ShopProduct[] = base.map((p, i) => {
  const m = META[p.slug];
  return {
    ...p,
    ...m,
    operations: p.slug === "motorised-blinds" ? (["Motorised"] as const) : OPERATIONS,
    // product shot + two room photos from /public/images (swap for real photos any time)
    gallery: [p.image, `room-${(i % 4) + 1}`, `room-${((i + 1) % 4) + 1}`],
  };
});

export const productHref = (slug: string) => `/products/${slug}`;

/* ---------- pricing ---------- */
export const areaSqft = (widthCm: number, heightCm: number) => (widthCm * heightCm) / 929.03;
export const chargeableArea = (widthCm: number, heightCm: number) => Math.max(areaSqft(widthCm, heightCm), MIN_AREA_SQFT);

/** Price of ONE blind for the given size (cm) and operation. */
export function priceFor(p: ShopProduct, widthCm: number, heightCm: number, operation: string) {
  return Math.round(chargeableArea(widthCm, heightCm) * p.rate + (operation === "Motorised" ? MOTOR_ADDON : 0));
}

/** Lowest price shown on listing cards. */
export const fromPrice = (p: ShopProduct) => priceFor(p, SIZE.min, SIZE.min, p.operations[0]);
