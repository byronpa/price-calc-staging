"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useQuote } from "@/context/quote-context"
import { productModels } from "@/data/wolf-valley-products"
import { ExternalLink } from "lucide-react"
import Image from "next/image"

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
    
    // Automatically enable custom size for custom models
    const isCustomModel = model.id?.toLowerCase().includes("custom") || model.name?.toLowerCase().includes("custom")
    if (isCustomModel) {
      dispatch({ type: "SET_CUSTOM_SIZE", payload: true })
    } else {
      // Reset custom size for non-custom models
      dispatch({ type: "SET_CUSTOM_SIZE", payload: false })
    }
    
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
            className={`cursor-pointer transition-all hover:shadow-lg h-full flex flex-col ${
              state.product?.id === model.id ? "ring-2 ring-blue-500 bg-blue-50" : "hover:bg-gray-50"
            }`}
            onClick={() => handleModelSelect(model)}
          >
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{model.name}</CardTitle>
                <Badge variant="secondary">
                  {model.baseDimensions.width}' × {model.baseDimensions.length}'
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              {model.image && (
                <div className="mb-4 relative h-40 w-full rounded-md overflow-hidden bg-gray-100">
                  <Image
                    src={model.image}
                    alt={model.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
              )}
              <p className="text-gray-600 mb-4 text-sm line-clamp-3 min-h-[3.75rem]">{model.description}</p>
              <div className="space-y-2 mt-auto">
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
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Bed/Bath:</span>
                  <span className="text-sm font-medium">
                    {model.bedrooms === 0 
                      ? `Studio • ${model.bathrooms} Bath` 
                      : `${model.bedrooms} Bed / ${model.bathrooms} Bath`}
                  </span>
                </div>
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
                {model.galleryUrl && (
                  <div className="pt-2 border-t">
                    <a
                      href={model.galleryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      <ExternalLink className="w-4 h-4" />
                      View Photos
                    </a>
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
