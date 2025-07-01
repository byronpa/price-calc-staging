"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useQuote } from "@/context/quote-context"
import { productModels } from "@/data/wolf-valley-products"
import type { ProductModel } from "@/types/quote"

export function BuildingSelectionStep() {
  const { state, dispatch } = useQuote()

  const handleBuildingSelect = (building: ProductModel) => {
    dispatch({ type: "SET_PRODUCT", payload: building })
  }

  const handleNext = () => {
    dispatch({ type: "SET_STEP", payload: 3 })
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 1 })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Select Building Type</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {productModels.map((building) => (
              <Card
                key={building.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  state.product?.id === building.id ? "ring-2 ring-blue-500 bg-blue-50" : "hover:bg-gray-50"
                }`}
                onClick={() => handleBuildingSelect(building)}
              >
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{building.name}</h3>
                  <p className="text-2xl font-bold text-green-600">${building.basePrice.toLocaleString()}</p>
                  <p className="text-sm text-gray-600 mt-1">Base Price</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={handleBack}>
          Back: Customer Info
        </Button>
        <Button onClick={handleNext} disabled={!state.product}>
          Next: Building Dimensions
        </Button>
      </div>
    </div>
  )
}
