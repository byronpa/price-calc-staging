"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useQuote } from "@/context/quote-context"
import { Info, Lock } from "lucide-react"

export function BuildingDimensionsStep() {
  const { state, dispatch } = useQuote()
  const [dimensions, setDimensions] = useState({
    width: state.dimensions.width ?? state.product?.baseDimensions.width ?? 0,
    length: state.dimensions.length ?? state.product?.baseDimensions.length ?? 0,
    wallHeight: state.dimensions.wallHeight ?? state.product?.baseDimensions.height ?? 0,
  })

  // Check if dimensions should be locked (for stock tiny homes)
  const isDimensionsLocked = () => {
    return state.product?.productType === "tiny-homes" && !state.product?.name.toLowerCase().includes("custom")
  }

  const handleDimensionChange = (field: string, value: string) => {
    if (isDimensionsLocked()) return // Don't allow changes for locked dimensions

    const numValue = Number.parseFloat(value) || 0
    const updated = { ...dimensions, [field]: numValue }
    setDimensions(updated)
    dispatch({ type: "SET_DIMENSIONS", payload: updated })
  }

  const handleNext = () => {
    dispatch({ type: "SET_STEP", payload: 4 })
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 2 })
  }

  const resetToBase = () => {
    if (state.product && !isDimensionsLocked()) {
      const baseDimensions = {
        width: state.product.baseDimensions.width,
        length: state.product.baseDimensions.length,
        wallHeight: state.product.baseDimensions.height,
      }
      setDimensions(baseDimensions)
      dispatch({ type: "SET_DIMENSIONS", payload: baseDimensions })
    }
  }

  // Calculate pricing impact
  const baseSqFt = state.product ? state.product.baseDimensions.width * state.product.baseDimensions.length : 0
  const currentSqFt = dimensions ? dimensions.width * dimensions.length : 0
  const sizeMultiplier = baseSqFt > 0 ? currentSqFt / baseSqFt : 1
  const adjustedPrice = state.product ? Math.round(state.product.basePrice * sizeMultiplier) : 0
  const priceDifference = state.product ? adjustedPrice - state.product.basePrice : 0

  const getProductTypeLabel = () => {
    switch (state.selectedProductType) {
      case "tiny-homes":
        return "Finished Tiny Home"
      case "cabin-shells":
        return "Cabin Shell"
      case "partial-cabins":
        return "Partial Cabin"
      default:
        return "Building"
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Customize Dimensions</h2>
        <p className="text-gray-600">Adjust the dimensions for your {state.product?.name}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Dimension Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>Building Dimensions</span>
              {isDimensionsLocked() && <Lock className="w-4 h-4 text-gray-500" />}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {isDimensionsLocked() ? (
              <Alert>
                <Lock className="h-4 w-4" />
                <AlertDescription>
                  Dimensions are locked for stock tiny home models. Only custom tiny homes allow dimension
                  modifications.
                </AlertDescription>
              </Alert>
            ) : null}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="width">Width (feet)</Label>
                <Input
                  id="width"
                  type="number"
                  min="8"
                  max="40"
                  step="2"
                  value={dimensions.width.toString()}
                  onChange={(e) => handleDimensionChange("width", e.target.value)}
                  disabled={isDimensionsLocked()}
                />
              </div>
              <div>
                <Label htmlFor="length">Length (feet)</Label>
                <Input
                  id="length"
                  type="number"
                  min="12"
                  max="60"
                  step="2"
                  value={dimensions.length.toString()}
                  onChange={(e) => handleDimensionChange("length", e.target.value)}
                  disabled={isDimensionsLocked()}
                />
              </div>
              <div>
                <Label htmlFor="wallHeight">Wall Height (feet)</Label>
                <Input
                  id="wallHeight"
                  type="number"
                  min="8"
                  max="16"
                  step="1"
                  value={dimensions.wallHeight.toString()}
                  onChange={(e) => handleDimensionChange("wallHeight", e.target.value)}
                  disabled={isDimensionsLocked()}
                />
              </div>
            </div>

            {!isDimensionsLocked() && (
              <div className="flex justify-center">
                <Button variant="outline" onClick={resetToBase}>
                  Reset to Base Dimensions
                </Button>
              </div>
            )}

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                {isDimensionsLocked()
                  ? "Stock tiny home models come with fixed dimensions to ensure quality and compliance."
                  : "Custom dimensions may affect pricing and delivery timeline. Our team will confirm feasibility and final pricing."}
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* Preview & Pricing */}
        <Card>
          <CardHeader>
            <CardTitle>Dimension Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Model:</span>
                <span className="font-semibold">{state.product?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Type:</span>
                <span className="font-semibold">{getProductTypeLabel()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Dimensions:</span>
                <span className="font-semibold">
                  {dimensions?.width}' × {dimensions?.length}' × {dimensions?.wallHeight}'
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Square Footage:</span>
                <span className="font-semibold">{currentSqFt} sq ft</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Base Price:</span>
                <span className="font-semibold">${state.product?.basePrice.toLocaleString()}</span>
              </div>
              {priceDifference !== 0 && !isDimensionsLocked() && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Size Adjustment:</span>
                  <span className={`font-semibold ${priceDifference > 0 ? "text-red-600" : "text-green-600"}`}>
                    {priceDifference > 0 ? "+" : ""}${priceDifference.toLocaleString()}
                  </span>
                </div>
              )}
              <hr />
              <div className="flex justify-between text-lg">
                <span className="font-semibold">Adjusted Price:</span>
                <span className="font-bold text-green-600">${adjustedPrice.toLocaleString()}</span>
              </div>
            </div>

            {state.product?.baseDimensions && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Base Model Specs</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <div>
                    Base Dimensions: {state.product.baseDimensions.width}' × {state.product.baseDimensions.length}' ×{" "}
                    {state.product.baseDimensions.height}'
                  </div>
                  <div>Base Square Footage: {baseSqFt} sq ft</div>
                  {state.product.bedrooms > 0 && (
                    <div>
                      Bedrooms/Bathrooms: {state.product.bedrooms} Bed / {state.product.bathrooms} Bath
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={handleBack}>
          Back
        </Button>
        <Button onClick={handleNext} disabled={!dimensions?.width || !dimensions?.length || !dimensions?.wallHeight}>
          Next
        </Button>
      </div>
    </div>
  )
}
