export interface PartialsOption {
  id: string
  name: string
  category: string
  unitPrice: number
  unit: string
  calculatedBy: "sqft" | "lnft" | "unit" | "custom"
  defaultQuantity?: number
  description?: string
  packages?: string[]
  applicableToSizes?: string[]
  required?: boolean
}

export const partialsOptions: PartialsOption[] = [
  // Foundation Options
  {
    id: "concrete-slab-4inch",
    name: '4" Concrete Slab Foundation',
    category: "foundation",
    unitPrice: 8,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "4-inch concrete slab foundation",
  },
  {
    id: "concrete-slab-6inch",
    name: '6" Concrete Slab Foundation',
    category: "foundation",
    unitPrice: 12,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "6-inch concrete slab foundation",
  },
  {
    id: "pier-and-beam",
    name: "Pier and Beam Foundation",
    category: "foundation",
    unitPrice: 15,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "Traditional pier and beam foundation",
  },
  {
    id: "crawl-space",
    name: "Crawl Space Foundation",
    category: "foundation",
    unitPrice: 18,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "Crawl space foundation with access",
  },

  // Framing Options
  {
    id: "floor-framing",
    name: "Floor Framing Package",
    category: "framing",
    unitPrice: 4,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "Complete floor framing system",
  },
  {
    id: "wall-framing",
    name: "Wall Framing Package",
    category: "framing",
    unitPrice: 6,
    unit: "wall sq ft",
    calculatedBy: "custom",
    description: "Complete wall framing system",
  },
  {
    id: "roof-framing",
    name: "Roof Framing Package",
    category: "framing",
    unitPrice: 8,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "Complete roof framing system",
  },

  // Roofing Options
  {
    id: "metal-roofing-29gauge",
    name: "29 Gauge Metal Roofing",
    category: "roofing",
    unitPrice: 3,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "29 gauge metal roofing material",
  },
  {
    id: "metal-roofing-26gauge",
    name: "26 Gauge Metal Roofing",
    category: "roofing",
    unitPrice: 4,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "26 gauge metal roofing material",
  },
  {
    id: "shingle-roofing",
    name: "Architectural Shingle Roofing",
    category: "roofing",
    unitPrice: 5,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "Architectural shingle roofing system",
  },

  // Siding Options
  {
    id: "lp-smartsiding-vertical",
    name: "LP SmartSiding Vertical Panels",
    category: "siding",
    unitPrice: 2.5,
    unit: "wall sq ft",
    calculatedBy: "custom",
    description: "LP SmartSiding vertical panel system",
  },
  {
    id: "lp-smartsiding-horizontal",
    name: "LP SmartSiding Horizontal Lap",
    category: "siding",
    unitPrice: 3.5,
    unit: "wall sq ft",
    calculatedBy: "custom",
    description: "LP SmartSiding horizontal lap siding",
  },
  {
    id: "board-batten-siding",
    name: "Board and Batten Siding",
    category: "siding",
    unitPrice: 4.5,
    unit: "wall sq ft",
    calculatedBy: "custom",
    description: "Board and batten siding system",
  },

  // Windows & Doors
  {
    id: "standard-window-2030",
    name: "20x30 Standard Window",
    category: "windows-doors",
    unitPrice: 150,
    unit: "each",
    calculatedBy: "unit",
    defaultQuantity: 1,
    description: "Standard 20x30 window",
  },
  {
    id: "standard-window-3030",
    name: "30x30 Standard Window",
    category: "windows-doors",
    unitPrice: 200,
    unit: "each",
    calculatedBy: "unit",
    defaultQuantity: 1,
    description: "Standard 30x30 window",
  },
  {
    id: "entry-door-standard",
    name: "Standard Entry Door",
    category: "windows-doors",
    unitPrice: 300,
    unit: "each",
    calculatedBy: "unit",
    defaultQuantity: 1,
    description: "Standard entry door with frame",
  },

  // Electrical Packages
  {
    id: "basic-electrical-package",
    name: "Basic Electrical Package",
    category: "electrical-packages",
    unitPrice: 1500,
    unit: "each",
    calculatedBy: "unit",
    defaultQuantity: 1,
    description: "Basic electrical package with panel and outlets",
  },
  {
    id: "standard-electrical-package",
    name: "Standard Electrical Package",
    category: "electrical-packages",
    unitPrice: 2500,
    unit: "each",
    calculatedBy: "unit",
    defaultQuantity: 1,
    description: "Standard electrical package with lights and switches",
  },
  {
    id: "premium-electrical-package",
    name: "Premium Electrical Package",
    category: "electrical-packages",
    unitPrice: 4000,
    unit: "each",
    calculatedBy: "unit",
    defaultQuantity: 1,
    description: "Premium electrical package with smart features",
  },

  // Plumbing Packages
  {
    id: "basic-plumbing-package",
    name: "Basic Plumbing Package",
    category: "plumbing-packages",
    unitPrice: 2000,
    unit: "each",
    calculatedBy: "unit",
    defaultQuantity: 1,
    description: "Basic plumbing package for one bathroom",
  },
  {
    id: "standard-plumbing-package",
    name: "Standard Plumbing Package",
    category: "plumbing-packages",
    unitPrice: 3500,
    unit: "each",
    calculatedBy: "unit",
    defaultQuantity: 1,
    description: "Standard plumbing package with kitchen and bath",
  },

  // Insulation Options
  {
    id: "fiberglass-insulation-walls",
    name: "Fiberglass Wall Insulation R13",
    category: "insulation",
    unitPrice: 1.5,
    unit: "wall sq ft",
    calculatedBy: "custom",
    description: "R13 fiberglass insulation for walls",
  },
  {
    id: "fiberglass-insulation-ceiling",
    name: "Fiberglass Ceiling Insulation R19",
    category: "insulation",
    unitPrice: 2,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "R19 fiberglass insulation for ceiling",
  },
  {
    id: "spray-foam-insulation",
    name: "Spray Foam Insulation Package",
    category: "insulation-packages",
    unitPrice: 3500,
    unit: "each",
    calculatedBy: "unit",
    defaultQuantity: 1,
    description: "Complete spray foam insulation package",
  },

  // Flooring Options
  {
    id: "subfloor-osb",
    name: "OSB Subflooring",
    category: "flooring",
    unitPrice: 2,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "OSB subflooring material",
  },
  {
    id: "subfloor-plywood",
    name: "Plywood Subflooring",
    category: "flooring",
    unitPrice: 3,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "Plywood subflooring material",
  },

  // Flooring Packages
  {
    id: "vinyl-flooring-package",
    name: "Vinyl Flooring Package",
    category: "flooring-packages",
    unitPrice: 6,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "Complete vinyl flooring installation",
  },
  {
    id: "laminate-flooring-package",
    name: "Laminate Flooring Package",
    category: "flooring-packages",
    unitPrice: 8,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "Complete laminate flooring installation",
  },

  // Interior Finish Options
  {
    id: "drywall-walls",
    name: "Drywall Wall Finish",
    category: "interior-finish",
    unitPrice: 4,
    unit: "wall sq ft",
    calculatedBy: "custom",
    description: "Drywall finish for interior walls",
  },
  {
    id: "drywall-ceiling",
    name: "Drywall Ceiling Finish",
    category: "interior-finish",
    unitPrice: 3.5,
    unit: "sq ft",
    calculatedBy: "sqft",
    description: "Drywall finish for ceiling",
  },

  // Service Options
  {
    id: "delivery-service",
    name: "Delivery Service",
    category: "services",
    unitPrice: 500,
    unit: "base + per mile",
    calculatedBy: "custom",
    defaultQuantity: 1,
    description: "Delivery service - base $500 + $3 per mile",
  },
  {
    id: "installation-service",
    name: "Professional Installation",
    category: "services",
    unitPrice: 2000,
    unit: "each",
    calculatedBy: "unit",
    defaultQuantity: 1,
    description: "Professional installation service",
  },
]

export function calculatePartialsOptionPrice(
  option: PartialsOption,
  quantity: number,
  dimensions?: { width: number; length: number; wallHeight: number },
  customParameters?: Record<string, number>,
): number {
  switch (option.calculatedBy) {
    case "sqft":
      if (!dimensions) return 0
      const sqft = dimensions.width * dimensions.length
      return option.unitPrice * sqft * quantity

    case "lnft":
      return option.unitPrice * quantity

    case "unit":
      return option.unitPrice * quantity

    case "custom":
      // Custom calculations for specific options
      if (option.id === "wall-framing" && dimensions) {
        const wallSqft = 2 * (dimensions.width + dimensions.length) * dimensions.wallHeight
        return option.unitPrice * wallSqft * quantity
      }
      if (option.id.includes("siding") && dimensions) {
        const wallSqft = 2 * (dimensions.width + dimensions.length) * dimensions.wallHeight
        return option.unitPrice * wallSqft
      }
      if (option.id === "fiberglass-insulation-walls" && dimensions) {
        const wallSqft = 2 * (dimensions.width + dimensions.length) * dimensions.wallHeight
        return option.unitPrice * wallSqft
      }
      if (option.id === "drywall-walls" && dimensions) {
        const wallSqft = 2 * (dimensions.width + dimensions.length) * dimensions.wallHeight
        return option.unitPrice * wallSqft
      }
      if (option.id === "delivery-service" && customParameters) {
        const baseCost = 500
        const mileageCost = (customParameters.deliveryMiles || 0) * 3
        return baseCost + mileageCost
      }
      return option.unitPrice * quantity

    default:
      return option.unitPrice * quantity
  }
}
