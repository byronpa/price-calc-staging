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
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },
  {
    id: "ext-beige",
    name: "Beige Exterior",
    price: 150,
    category: "exterior-color",
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },
  {
    id: "ext-gray",
    name: "Gray Exterior",
    price: 150,
    category: "exterior-color",
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },
  {
    id: "ext-brown",
    name: "Brown Exterior",
    price: 200,
    category: "exterior-color",
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },

  // Interior Colors
  {
    id: "int-white",
    name: "White Interior",
    price: 0,
    category: "interior-color",
    productTypes: ["cabin"],
    selected: false,
  },
  {
    id: "int-beige",
    name: "Beige Interior",
    price: 100,
    category: "interior-color",
    productTypes: ["cabin"],
    selected: false,
  },
  {
    id: "int-gray",
    name: "Gray Interior",
    price: 100,
    category: "interior-color",
    productTypes: ["cabin"],
    selected: false,
  },

  // Doors
  {
    id: "door-standard",
    name: "Standard Door",
    price: 0,
    category: "door",
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },
  {
    id: "door-double",
    name: "Double Door",
    price: 300,
    category: "door",
    productTypes: ["utility", "barn", "garage"],
    selected: false,
  },
  {
    id: "door-roll-up",
    name: "Roll-up Door",
    price: 800,
    category: "door",
    productTypes: ["garage"],
    selected: false,
  },

  // Windows
  {
    id: "window-none",
    name: "No Windows",
    price: 0,
    category: "window",
    productTypes: ["utility", "barn", "garage"],
    selected: false,
  },
  {
    id: "window-standard",
    name: "Standard Windows",
    price: 200,
    category: "window",
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },
  {
    id: "window-premium",
    name: "Premium Windows",
    price: 500,
    category: "window",
    productTypes: ["cabin"],
    selected: false,
  },

  // Flooring
  {
    id: "floor-treated",
    name: "Treated Floor Joists",
    price: 300,
    category: "flooring",
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },
  {
    id: "floor-plywood",
    name: "Plywood Flooring",
    price: 400,
    category: "flooring",
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },
  {
    id: "floor-vinyl",
    name: "Vinyl Flooring",
    price: 800,
    category: "flooring",
    productTypes: ["cabin"],
    selected: false,
  },

  // Electrical
  {
    id: "electric-basic",
    name: "Basic Electrical Package",
    price: 500,
    category: "electrical",
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },
  {
    id: "electric-premium",
    name: "Premium Electrical Package",
    price: 1200,
    category: "electrical",
    productTypes: ["garage", "cabin"],
    selected: false,
  },

  // Insulation
  {
    id: "insulation-basic",
    name: "Basic Insulation",
    price: 600,
    category: "insulation",
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },
  {
    id: "insulation-premium",
    name: "Premium Insulation",
    price: 1000,
    category: "insulation",
    productTypes: ["cabin"],
    selected: false,
  },

  // Roofing
  {
    id: "roof-standard",
    name: "Standard Metal Roof",
    price: 0,
    category: "roofing",
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },
  {
    id: "roof-premium",
    name: "Premium Metal Roof",
    price: 800,
    category: "roofing",
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },
  {
    id: "roof-shingle",
    name: "Architectural Shingles",
    price: 1200,
    category: "roofing",
    productTypes: ["cabin"],
    selected: false,
  },

  // Siding
  {
    id: "siding-standard",
    name: "Standard Metal Siding",
    price: 0,
    category: "siding",
    productTypes: ["utility", "barn", "garage"],
    selected: false,
  },
  {
    id: "siding-premium",
    name: "Premium Metal Siding",
    price: 600,
    category: "siding",
    productTypes: ["utility", "barn", "garage"],
    selected: false,
  },
  {
    id: "siding-wood",
    name: "Wood Siding",
    price: 1500,
    category: "siding",
    productTypes: ["cabin"],
    selected: false,
  },

  // Foundation
  {
    id: "foundation-skids",
    name: "Treated Skids",
    price: 0,
    category: "foundation",
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },
  {
    id: "foundation-concrete",
    name: "Concrete Pad",
    price: 800,
    category: "foundation",
    productTypes: ["utility", "barn", "garage", "cabin"],
    selected: false,
  },
  {
    id: "foundation-crawl",
    name: "Crawl Space Foundation",
    price: 1500,
    category: "foundation",
    productTypes: ["cabin"],
    selected: false,
  },
]
