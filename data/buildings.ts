import type { BuildingOption, QuoteOption } from "@/types/quote"

export const buildingOptions: BuildingOption[] = [
  { id: "wv-economy-utility", name: "WV Economy Utility Shed", basePrice: 2500, category: "utility" },
  { id: "wv-premium-utility", name: "WV Premium Utility Shed", basePrice: 3200, category: "utility" },
  { id: "wv-deluxe-barn", name: "WV Deluxe Barn", basePrice: 4500, category: "barn" },
  { id: "wv-garage", name: "WV Garage", basePrice: 5800, category: "garage" },
  { id: "wv-cabin", name: "WV Cabin", basePrice: 7200, category: "cabin" },
]

export const availableOptions: QuoteOption[] = [
  // Exterior Colors
  {
    id: "ext-white",
    name: "White Exterior",
    price: 0,
    category: "exterior-color",
    selected: false,
    productTypes: ["utility", "barn", "garage", "cabin"],
  },
  {
    id: "ext-beige",
    name: "Beige Exterior",
    price: 150,
    category: "exterior-color",
    selected: false,
    productTypes: ["utility", "barn", "garage", "cabin"],
  },
  {
    id: "ext-gray",
    name: "Gray Exterior",
    price: 150,
    category: "exterior-color",
    selected: false,
    productTypes: ["utility", "barn", "garage", "cabin"],
  },
  {
    id: "ext-brown",
    name: "Brown Exterior",
    price: 200,
    category: "exterior-color",
    selected: false,
    productTypes: ["utility", "barn", "garage", "cabin"],
  },

  // Interior Colors
  {
    id: "int-white",
    name: "White Interior",
    price: 0,
    category: "interior-color",
    selected: false,
    productTypes: ["barn", "garage", "cabin"],
  },
  {
    id: "int-beige",
    name: "Beige Interior",
    price: 100,
    category: "interior-color",
    selected: false,
    productTypes: ["barn", "garage", "cabin"],
  },
  {
    id: "int-gray",
    name: "Gray Interior",
    price: 100,
    category: "interior-color",
    selected: false,
    productTypes: ["barn", "garage", "cabin"],
  },

  // Doors
  {
    id: "door-standard",
    name: "Standard Door",
    price: 0,
    category: "door",
    selected: false,
    productTypes: ["utility", "barn", "garage", "cabin"],
  },
  {
    id: "door-double",
    name: "Double Door",
    price: 300,
    category: "door",
    selected: false,
    productTypes: ["barn", "garage", "cabin"],
  },
  {
    id: "door-roll-up",
    name: "Roll-up Door",
    price: 800,
    category: "door",
    selected: false,
    productTypes: ["garage"],
  },

  // Windows
  {
    id: "window-none",
    name: "No Windows",
    price: 0,
    category: "window",
    selected: false,
    productTypes: ["utility", "barn", "garage", "cabin"],
  },
  {
    id: "window-standard",
    name: "Standard Windows (2)",
    price: 400,
    category: "window",
    selected: false,
    productTypes: ["barn", "garage", "cabin"],
  },
  {
    id: "window-premium",
    name: "Premium Windows (4)",
    price: 800,
    category: "window",
    selected: false,
    productTypes: ["cabin"],
  },

  // Flooring
  {
    id: "floor-concrete",
    name: "Concrete Floor",
    price: 0,
    category: "flooring",
    selected: false,
    productTypes: ["utility", "barn", "garage"],
  },
  {
    id: "floor-wood",
    name: "Wood Flooring",
    price: 600,
    category: "flooring",
    selected: false,
    productTypes: ["barn", "cabin"],
  },
  {
    id: "floor-vinyl",
    name: "Vinyl Flooring",
    price: 400,
    category: "flooring",
    selected: false,
    productTypes: ["cabin"],
  },

  // Electrical
  {
    id: "elec-none",
    name: "No Electrical",
    price: 0,
    category: "electrical",
    selected: false,
    productTypes: ["utility", "barn", "garage", "cabin"],
  },
  {
    id: "elec-basic",
    name: "Basic Electrical Package",
    price: 800,
    category: "electrical",
    selected: false,
    productTypes: ["barn", "garage", "cabin"],
  },
  {
    id: "elec-premium",
    name: "Premium Electrical Package",
    price: 1500,
    category: "electrical",
    selected: false,
    productTypes: ["garage", "cabin"],
  },

  // Insulation
  {
    id: "insul-none",
    name: "No Insulation",
    price: 0,
    category: "insulation",
    selected: false,
    productTypes: ["utility", "barn", "garage", "cabin"],
  },
  {
    id: "insul-standard",
    name: "Standard Insulation",
    price: 600,
    category: "insulation",
    selected: false,
    productTypes: ["barn", "garage", "cabin"],
  },
  {
    id: "insul-premium",
    name: "Premium Insulation",
    price: 1200,
    category: "insulation",
    selected: false,
    productTypes: ["cabin"],
  },

  // Roofing
  {
    id: "roof-standard",
    name: "Standard Metal Roof",
    price: 0,
    category: "roofing",
    selected: false,
    productTypes: ["utility", "barn", "garage", "cabin"],
  },
  {
    id: "roof-premium",
    name: "Premium Metal Roof",
    price: 500,
    category: "roofing",
    selected: false,
    productTypes: ["barn", "garage", "cabin"],
  },
  {
    id: "roof-shingle",
    name: "Architectural Shingles",
    price: 800,
    category: "roofing",
    selected: false,
    productTypes: ["cabin"],
  },
]
