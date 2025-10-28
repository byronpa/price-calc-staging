export interface WVBColor {
  id: string
  name: string
  hexCode: string
  category: string[]
  price: number
  description?: string
}

export const wvbColors: WVBColor[] = [
  {
    id: "hawaiian-blue",
    name: "Hawaiian Blue",
    hexCode: "#5B7A8C",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "A calming blue-gray tone",
  },
  {
    id: "black",
    name: "Black",
    hexCode: "#2C2C2C",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Classic black finish",
  },
  {
    id: "barn-red",
    name: "Barn Red",
    hexCode: "#8B3A3A",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Traditional barn red",
  },
  {
    id: "polar-white",
    name: "Polar White",
    hexCode: "#F5F5F5",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Clean off-white tone",
  },
  {
    id: "ivory",
    name: "Ivory",
    hexCode: "#F0E6D2",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Warm cream color",
  },
  {
    id: "clay",
    name: "Clay",
    hexCode: "#8B7355",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Natural clay brown",
  },
  {
    id: "pure-white",
    name: "Pure White",
    hexCode: "#FFFFFF",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Bright white finish",
  },
  {
    id: "light-gray",
    name: "Light Gray",
    hexCode: "#A8A8A8",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Soft light gray",
  },
  {
    id: "charcoal",
    name: "Charcoal",
    hexCode: "#4A4A4A",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Deep charcoal gray",
  },
  {
    id: "sierra-tan",
    name: "Sierra Tan",
    hexCode: "#B8956B",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Warm tan color",
  },
  {
    id: "brown",
    name: "Brown",
    hexCode: "#654321",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Rich brown tone",
  },
  {
    id: "bronze",
    name: "Bronze",
    hexCode: "#5C4033",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Metallic bronze finish",
  },
  {
    id: "burgundy",
    name: "Burgundy",
    hexCode: "#722F37",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Deep burgundy red",
  },
  {
    id: "gallery-blue",
    name: "Gallery Blue",
    hexCode: "#2E4A6B",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Deep navy blue",
  },
  {
    id: "forest-green",
    name: "Forest Green",
    hexCode: "#355E3B",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Rich forest green",
  },
  {
    id: "stone",
    name: "Stone",
    hexCode: "#B8A082",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Natural stone color",
  },
  {
    id: "bright-red",
    name: "Bright Red",
    hexCode: "#CC3333",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Vibrant red finish",
  },
  {
    id: "county-charcoal",
    name: "County Charcoal",
    hexCode: "#36454F",
    category: ["roof", "siding", "trim"],
    price: 0,
    description: "Very dark charcoal",
  },
]

export const colorsByCategory = {
  roof: wvbColors.filter((color) => color.category.includes("roof")),
  siding: wvbColors.filter((color) => color.category.includes("siding")),
  trim: wvbColors.filter((color) => color.category.includes("trim")),
  // New color categories reuse the same palette for now
  interiorFloor: wvbColors,
  interiorWall: wvbColors,
  interiorTrim: wvbColors,
  cabinet: wvbColors,
  counterTop: wvbColors,
  deck: wvbColors,
  skirting: wvbColors,
}

export const defaultColorSelections = {
  roof: "charcoal",
  siding: "polar-white",
  trim: "pure-white",
  interiorFloor: "light-gray",
  interiorWall: "ivory",
  interiorTrim: "pure-white",
  cabinet: "pure-white",
  counterTop: "stone",
  deck: "brown",
  skirting: "charcoal",
}
