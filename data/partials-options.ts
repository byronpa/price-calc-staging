export interface PartialsOption {
  id: string
  name: string
  unitPrice: number
  unit: string
  category: string
  description?: string
  calculatedBy: "sqft" | "linft" | "unit" | "custom"
  defaultQuantity?: number
  packages?: string[]
  minSize?: { width: number; length: number }
  maxSize?: { width: number; length: number }
  compatibility?: string[]
}

export const partialsOptions: PartialsOption[] = [
  // Blockwork & Foundation
  {
    id: "concrete-blocks",
    name: "Concrete Blocks",
    unitPrice: 8,
    unit: "each",
    category: "foundation",
    description: "Concrete blocks for foundation support",
    calculatedBy: "unit",
    defaultQuantity: 20,
  },
  {
    id: "4x8x16-cap-blocks-wvb",
    name: "4x8x16 Cap Blocks Package Provided by WVB",
    unitPrice: 300,
    unit: "package",
    category: "foundation",
    description: "Cap blocks package provided by Wolf Valley Buildings",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
  {
    id: "8x8x16-center-blocks-wvb",
    name: "8x8x16 Center Blocks Package Provided by WVB",
    unitPrice: 180,
    unit: "package",
    category: "foundation",
    description: "Center blocks package provided by Wolf Valley Buildings",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
  {
    id: "4x8x16-cap-blocks-customer",
    name: "4x8x16 Cap Blocks Provided by Customer",
    unitPrice: 0,
    unit: "package",
    category: "foundation",
    description: "Cap blocks provided by customer (no charge)",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
  {
    id: "8x8x16-center-blocks-customer",
    name: "8x8x16 Center Blocks Provided by Customer",
    unitPrice: 0,
    unit: "package",
    category: "foundation",
    description: "Center blocks provided by customer (no charge)",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },

  // Piers & Support
  {
    id: "piers-standard-height",
    name: 'Piers - Standard Height (12")',
    unitPrice: 30,
    unit: "each",
    category: "foundation",
    description: "Standard 12-inch height piers",
    calculatedBy: "unit",
    defaultQuantity: 8,
  },
  {
    id: "piers-custom-height-16",
    name: 'Piers - Custom Height (16")',
    unitPrice: 35,
    unit: "each",
    category: "foundation",
    description: "Custom 16-inch height piers",
    calculatedBy: "unit",
    defaultQuantity: 8,
  },
  {
    id: "piers-custom-height-20",
    name: 'Piers - Custom Height (20")',
    unitPrice: 40,
    unit: "each",
    category: "foundation",
    description: "Custom 20-inch height piers",
    calculatedBy: "unit",
    defaultQuantity: 8,
  },

  // Anchoring Systems
  {
    id: "30-inch-helix-anchors",
    name: '30" Helix Anchors (3150lb rated)',
    unitPrice: 100,
    unit: "each",
    category: "anchoring",
    description: "30-inch helix anchors rated to 3150lb (customer must call 811)",
    calculatedBy: "unit",
    defaultQuantity: 8,
  },
  {
    id: "24-inch-barbed-anchors",
    name: '24" Barbed Anchors',
    unitPrice: 120,
    unit: "set of 4",
    category: "anchoring",
    description: "Set of 4 24-inch barbed anchors",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
  {
    id: "30-inch-barbed-anchors",
    name: '30" Barbed Anchors',
    unitPrice: 160,
    unit: "set of 4",
    category: "anchoring",
    description: "Set of 4 30-inch barbed anchors",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
  {
    id: "additional-barbed-anchors-24",
    name: 'Additional 24" Barbed Anchors',
    unitPrice: 35,
    unit: "each",
    category: "anchoring",
    description: "Additional 24-inch barbed anchors",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
  {
    id: "additional-barbed-anchors-30",
    name: 'Additional 30" Barbed Anchors',
    unitPrice: 45,
    unit: "each",
    category: "anchoring",
    description: "Additional 30-inch barbed anchors",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },

  // Delivery & Setup
  {
    id: "delivery-standard",
    name: "Standard Delivery",
    unitPrice: 2,
    unit: "per mile",
    category: "delivery",
    description: "Standard delivery service per mile",
    calculatedBy: "custom",
    defaultQuantity: 50,
  },
  {
    id: "setup-onsite",
    name: "On-Site Setup Service",
    unitPrice: 500,
    unit: "flat rate",
    category: "delivery",
    description: "Professional on-site setup service",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
  {
    id: "crane-service",
    name: "Crane Service",
    unitPrice: 800,
    unit: "per day",
    category: "delivery",
    description: "Crane service for difficult access locations",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },

  // Site Preparation
  {
    id: "site-leveling",
    name: "Site Leveling Service",
    unitPrice: 15,
    unit: "per sq ft",
    category: "site-prep",
    description: "Professional site leveling service",
    calculatedBy: "sqft",
  },
  {
    id: "gravel-pad",
    name: "Gravel Pad Preparation",
    unitPrice: 8,
    unit: "per sq ft",
    category: "site-prep",
    description: "Gravel pad preparation for building placement",
    calculatedBy: "sqft",
  },
  {
    id: "excavation",
    name: "Excavation Service",
    unitPrice: 150,
    unit: "per hour",
    category: "site-prep",
    description: "Excavation service for site preparation",
    calculatedBy: "unit",
    defaultQuantity: 4,
  },

  // Utility Connections
  {
    id: "electrical-hookup",
    name: "Electrical Hookup Service",
    unitPrice: 750,
    unit: "flat rate",
    category: "utilities",
    description: "Professional electrical hookup service",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
  {
    id: "plumbing-hookup",
    name: "Plumbing Hookup Service",
    unitPrice: 950,
    unit: "flat rate",
    category: "utilities",
    description: "Professional plumbing hookup service",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
  {
    id: "septic-connection",
    name: "Septic System Connection",
    unitPrice: 1200,
    unit: "flat rate",
    category: "utilities",
    description: "Septic system connection service",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },

  // Permits & Documentation
  {
    id: "building-permit-assistance",
    name: "Building Permit Assistance",
    unitPrice: 500,
    unit: "flat rate",
    category: "permits",
    description: "Assistance with building permit applications",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
  {
    id: "engineering-plans",
    name: "Engineering Plans",
    unitPrice: 2000,
    unit: "per set",
    category: "permits",
    description: "Professional engineering plans with stamp",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
  {
    id: "survey-service",
    name: "Property Survey Service",
    unitPrice: 800,
    unit: "flat rate",
    category: "permits",
    description: "Professional property survey service",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },

  // Temporary Services
  {
    id: "temporary-power",
    name: "Temporary Power Setup",
    unitPrice: 300,
    unit: "flat rate",
    category: "temporary",
    description: "Temporary power setup during construction",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
  {
    id: "temporary-fencing",
    name: "Temporary Fencing",
    unitPrice: 5,
    unit: "per linear ft",
    category: "temporary",
    description: "Temporary fencing for construction site",
    calculatedBy: "linft",
    defaultQuantity: 100,
  },
  {
    id: "portable-toilet",
    name: "Portable Toilet Rental",
    unitPrice: 150,
    unit: "per month",
    category: "temporary",
    description: "Portable toilet rental for construction period",
    calculatedBy: "unit",
    defaultQuantity: 2,
  },

  // Finishing Services
  {
    id: "interior-finishing",
    name: "Interior Finishing Service",
    unitPrice: 25,
    unit: "per sq ft",
    category: "finishing",
    description: "Professional interior finishing service",
    calculatedBy: "sqft",
  },
  {
    id: "exterior-finishing",
    name: "Exterior Finishing Service",
    unitPrice: 15,
    unit: "per sq ft",
    category: "finishing",
    description: "Professional exterior finishing service",
    calculatedBy: "sqft",
  },
  {
    id: "painting-service",
    name: "Professional Painting Service",
    unitPrice: 8,
    unit: "per sq ft",
    category: "finishing",
    description: "Professional painting service for walls",
    calculatedBy: "sqft",
  },

  // Cleanup & Maintenance
  {
    id: "construction-cleanup",
    name: "Construction Cleanup",
    unitPrice: 400,
    unit: "flat rate",
    category: "cleanup",
    description: "Complete construction site cleanup",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
  {
    id: "debris-removal",
    name: "Debris Removal Service",
    unitPrice: 200,
    unit: "per load",
    category: "cleanup",
    description: "Construction debris removal service",
    calculatedBy: "unit",
    defaultQuantity: 2,
  },
  {
    id: "final-inspection",
    name: "Final Inspection Service",
    unitPrice: 250,
    unit: "flat rate",
    category: "cleanup",
    description: "Final quality inspection service",
    calculatedBy: "unit",
    defaultQuantity: 1,
  },
]

export function calculatePartialsOptionPrice(
  option: PartialsOption,
  quantity: number,
  dimensions?: { width: number; length: number; wallHeight: number },
  customParams?: { miles?: number; hours?: number },
): number {
  switch (option.calculatedBy) {
    case "sqft":
      if (!dimensions) return 0
      const sqft = dimensions.width * dimensions.length
      return option.unitPrice * sqft * quantity

    case "linft":
      if (!dimensions) return option.unitPrice * quantity
      // For linear foot calculations, use perimeter for most options
      const perimeter = 2 * (dimensions.width + dimensions.length)
      return option.unitPrice * perimeter * quantity

    case "unit":
      return option.unitPrice * quantity

    case "custom":
      // Handle custom calculations for delivery, hourly services, etc.
      if (option.id === "delivery-standard" && customParams?.miles) {
        return option.unitPrice * customParams.miles
      }
      if (option.id === "excavation" && customParams?.hours) {
        return option.unitPrice * customParams.hours
      }
      return option.unitPrice * quantity

    default:
      return option.unitPrice * quantity
  }
}
