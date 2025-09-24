"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useQuote } from "@/context/quote-context"
import { productModels } from "@/data/wolf-valley-products"

export function ModelSelectionStep() {
  const { state, dispatch, isProductTypeComplete, isCustomerInfoComplete } = useQuote()

  const availableModels = productModels.filter((model) => model.productType === state.selectedProductType)

  const handleModelSelect = (model: any) => {
    dispatch({ type: "SET_PRODUCT", payload: model })
    dispatch({
      type: "SET_DIMENSIONS",
      payload: {
        width: model.baseDimensions.width,
        length: model.baseDimensions.length,
        wallHeight: model.baseDimensions.height,
      },
    })
    // Move forward automatically after selecting a model
    if (isProductTypeComplete() && isCustomerInfoComplete()) {
      dispatch({ type: "SET_STEP", payload: 2 })
    }
  }

  const handleNext = () => {
    if (state.product && isProductTypeComplete() && isCustomerInfoComplete()) {
      dispatch({ type: "SET_STEP", payload: 2 })
    }
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 0 })
  }

  const getProductTypeLabel = () => {
    switch (state.selectedProductType) {
      case "tiny-homes":
        return "Finished Tiny Homes"
      case "cabin-shells":
        return "Cabin Shells"
      case "partials":
        return "Partial Cabins"
      default:
        return "Models"
    }
  }

  const canProceed = state.product && isProductTypeComplete() && isCustomerInfoComplete()

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Model</h2>
        <p className="text-gray-600">Choose from our {getProductTypeLabel()} collection</p>
      </div>

      {/* Model Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {availableModels.map((model) => (
          <Card
            key={model.id}
            className={`cursor-pointer transition-all hover:shadow-lg ${
              state.product?.id === model.id ? "ring-2 ring-blue-500 bg-blue-50" : "hover:bg-gray-50"
            }`}
            onClick={() => handleModelSelect(model)}
          >
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{model.name}</CardTitle>
                <Badge variant="secondary">
                  {model.baseDimensions.width}' × {model.baseDimensions.length}'
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4 text-sm">{model.description}</p>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Dimensions:</span>
                  <span className="text-sm font-medium">
                    {model.baseDimensions.width}' × {model.baseDimensions.length}' × {model.baseDimensions.height}'
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Square Footage:</span>
                  <span className="text-sm font-medium">{model.squareFootage} sq ft</span>
                </div>
                {model.bedrooms > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Bed/Bath:</span>
                    <span className="text-sm font-medium">
                      {model.bedrooms} Bed / {model.bathrooms} Bath
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t">
                  <span className="font-semibold">{model.maxPrice ? "Price Range:" : "Starting Price:"}</span>
                  <span className="text-lg font-bold text-green-600">
                    {model.maxPrice
                      ? `$${model.basePrice.toLocaleString()} - $${model.maxPrice.toLocaleString()}`
                      : `$${model.basePrice.toLocaleString()}`}
                  </span>
                </div>
                {model.certifiedBuildPercent && (
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Certified Build:</span>
                    <span>+{model.certifiedBuildPercent}%</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-start">
        <Button variant="outline" onClick={handleBack}>Back: Customer Info</Button>
      </div>
    </div>
  )
}
