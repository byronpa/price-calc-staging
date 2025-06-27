"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useQuote } from "@/context/quote-context"
import { Home, Building, Warehouse, TreePine } from "lucide-react"

const productTypes = [
  {
    id: "tiny-homes",
    name: "Tiny Homes",
    description: "Complete finished tiny homes ready for living",
    icon: Home,
    color: "bg-blue-500",
    priceRange: "$55,000 - $185,000",
  },
  {
    id: "cabin-shells",
    name: "Cabin Shells",
    description: "Basic cabin structure ready for custom finishing",
    icon: Building,
    color: "bg-green-500",
    priceRange: "$35,000 - $125,000",
  },
  {
    id: "sheds",
    name: "Sheds",
    description: "Storage and workshop solutions",
    icon: Warehouse,
    color: "bg-orange-500",
    priceRange: "$2,500 - $16,000",
  },
  {
    id: "animal-shelters",
    name: "Animal Shelters",
    description: "Loafing sheds for livestock and horses",
    icon: TreePine,
    color: "bg-amber-500",
    priceRange: "$4,500 - $18,000",
  },
]

export function ProductTypeStep() {
  const { state, dispatch } = useQuote()

  const handleProductTypeSelect = (productType: string) => {
    dispatch({ type: "SET_PRODUCT_TYPE", payload: productType })
  }

  const handleNext = () => {
    dispatch({ type: "SET_STEP", payload: 2 })
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 0 })
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Product Type</h2>
        <p className="text-gray-600">Choose the type of building you're interested in</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {productTypes.map((type) => {
          const IconComponent = type.icon
          return (
            <Card
              key={type.id}
              className={`cursor-pointer transition-all hover:shadow-lg ${
                state.selectedProductType === type.id ? "ring-2 ring-blue-500 bg-blue-50" : "hover:bg-gray-50"
              }`}
              onClick={() => handleProductTypeSelect(type.id)}
            >
              <CardContent className="p-6 text-center">
                <div className={`w-16 h-16 ${type.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <IconComponent className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{type.name}</h3>
                <p className="text-sm text-gray-600 mb-3">{type.description}</p>
                <p className="text-sm font-semibold text-green-600">{type.priceRange}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={handleBack}>
          Back: Customer Info
        </Button>
        <Button onClick={handleNext} disabled={!state.selectedProductType}>
          Next: Select Model
        </Button>
      </div>
    </div>
  )
}
