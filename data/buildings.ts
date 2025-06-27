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
  { id: "ext-white", name: "White Exterior", price: 0, category: "exterior-color", selected: false },
  { id: "ext-beige", name: "Beige Exterior", price: 150, category: "exterior-color", selected: false },
  { id: "ext-gray", name: "Gray Exterior", price: 150, category: "exterior-color", selected: false },
  { id: "ext-brown", name: "Brown Exterior", price: 200, category: "exterior-color", selected: false },

  // Interior Colors
  { id: "int-white", name: "White Interior", price: 0, category: "interior-color", selected: false },
  { id: "int-beige", name: "Beige Interior", price: 100, category: "interior-color", selected: false },
  { id: "int-gray", name: "Gray Interior", price: 100, category: "interior-color", selected: false },

  // Doors
  { id: "door-standard", name: "Standard Door", price: 0, category: "door", selected: false },
  { id: "door-double", name: "Double Door", price: 300, category: "door", selected: false },
  { id: "door-roll-up", name: "Roll-up Door", price: 800, category: "door", selected: false },

  // Windows
  { id: "window-none", name: "No Windows", price: 0, category: "window", selected: false },
  { id: "window-2x3", name: "2x3 Window", price: 150, category: "window", selected: false },
  { id: "window-3x4", name: "3x4 Window", price: 200, category: "window", selected: false },
  { id: "window-4x4", name: "4x4 Window", price: 250, category: "window", selected: false },

  // Insulation
  { id: "insulation-none", name: "No Insulation", price: 0, category: "insulation", selected: false },
  { id: "insulation-basic", name: "Basic Insulation", price: 400, category: "insulation", selected: false },
  { id: "insulation-premium", name: "Premium Insulation", price: 800, category: "insulation", selected: false },

  // Flooring
  { id: "floor-treated", name: "Treated Floor", price: 0, category: "flooring", selected: false },
  { id: "floor-vinyl", name: "Vinyl Flooring", price: 600, category: "flooring", selected: false },
  { id: "floor-concrete", name: "Concrete Floor", price: 1200, category: "flooring", selected: false },

  // Electrical
  { id: "electric-none", name: "No Electrical", price: 0, category: "electrical", selected: false },
  { id: "electric-basic", name: "Basic Electrical Package", price: 800, category: "electrical", selected: false },
  { id: "electric-premium", name: "Premium Electrical Package", price: 1500, category: "electrical", selected: false },
]
