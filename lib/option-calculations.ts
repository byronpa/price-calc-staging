import type { OptionItem } from "./database-options"

export function calculateOptionPrice(
  option: OptionItem,
  quantity = 1,
  dimensions?: { width: number; length: number; wallHeight: number },
  customParameters?: Record<string, number>,
): number {
  if (!option) return 0

  const basePrice = option.unitPrice || option.basePrice || 0

  // Handle custom calculations
  if (option.calculatedBy === "custom") {
    switch (option.id) {
      case "delivery-service":
        const miles = customParameters?.deliveryMiles || 0
        return 500 + miles * 3 // Base $500 + $3 per mile

      case "excavation-service":
        const hours = customParameters?.excavationHours || 0
        return hours * 150 // $150 per hour

      case "temporary-fencing":
        const feet = customParameters?.fencingFeet || 0
        return feet * 8 // $8 per linear foot

      default:
        return basePrice * quantity
    }
  }

  // Handle square footage calculations
  if (option.calculatedBy === "sqft" && dimensions) {
    const sqft = dimensions.width * dimensions.length
    return basePrice * sqft
  }

  // Handle linear foot calculations
  if (option.calculatedBy === "linft") {
    const linft = option.defaultQuantity || quantity
    return basePrice * linft
  }

  // Default unit-based calculation
  return basePrice * quantity
}

export function getDefaultQuantity(option: OptionItem): number {
  return option.defaultQuantity || 1
}

export function supportsQuantityInput(option: OptionItem): boolean {
  // Options that don't support quantity input
  const fixedQuantityOptions = [
    "delivery-service",
    "excavation-service",
    "site-leveling",
    "gravel-pad",
    "temporary-fencing",
    "electrical-hookup",
    "plumbing-hookup",
    "hvac-installation",
    "foundation-prep",
    "permit-assistance",
  ]

  // Options calculated by sqft or linft don't need quantity input
  const calculatedOptions = option.calculatedBy === "sqft" || option.calculatedBy === "linft"

  return !fixedQuantityOptions.includes(option.id) && !calculatedOptions
}
