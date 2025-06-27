"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useQuote } from "@/context/quote-context"

export function BuildingDimensionsStep() {
  const { state, dispatch } = useQuote()
  const [dimensions, setDimensions] = useState({
    width: state.dimensions.width || state.product?.baseDimensions.width || 12,
    length: state.dimensions.length || state.product?.baseDimensions.length || 16,
    wallHeight: state.dimensions.wallHeight || state.product?.baseDimensions.height || 8,
  })

  const handleNext = () => {
    dispatch({ type: "SET_DIMENSIONS", payload: dimensions })
    dispatch({ type: "SET_STEP", payload: 4 }) // Changed from 4 to 4
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 2 }) // Changed from 2 to 2
  }

  const squareFootage = dimensions.width * dimensions.length
  const baseDimensions = state.product?.baseDimensions

  // Calculate price adjustment for size changes
  const baseSqFt = baseDimensions ? baseDimensions.width * baseDimensions.length : 0
  const sizeMultiplier = baseSqFt > 0 ? squareFootage / baseSqFt : 1
  const adjustedBasePrice = state.product ? Math.round(state.product.basePrice * sizeMultiplier) : 0

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Customize Dimensions</h2>
        <p className="text-gray-600">Adjust the size to meet your needs</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Building Dimensions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="width">Width (feet)</Label>
              <Input
                id="width"
                type="number"
                min="8"
                max="40"
                value={dimensions.width}
                onChange={(e) => setDimensions({ ...dimensions, width: Number.parseInt(e.target.value) || 12 })}
              />
            </div>
            <div>
              <Label htmlFor="length">Length (feet)</Label>
              <Input
                id="length"
                type="number"
                min="8"
                max="60"
                value={dimensions.length}
                onChange={(e) => setDimensions({ ...dimensions, length: Number.parseInt(e.target.value) || 16 })}
              />
            </div>
            <div>
              <Label htmlFor="wall-height">Wall Height (feet)</Label>
              <Input
                id="wall-height"
                type="number"
                min="7"
                max="16"
                value={dimensions.wallHeight}
                onChange={(e) => setDimensions({ ...dimensions, wallHeight: Number.parseInt(e.target.value) || 8 })}
              />
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-3">Building Summary</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Square Footage:</span>
                <span className="font-semibold ml-2">{squareFootage} sq ft</span>
              </div>
              <div>
                <span className="text-gray-600">Adjusted Base Price:</span>
                <span className="font-semibold ml-2 text-green-600">${adjustedBasePrice.toLocaleString()}</span>
              </div>
            </div>
            {baseDimensions && sizeMultiplier !== 1 && (
              <div className="mt-2 text-xs text-gray-500">
                * Price adjusted from base {baseDimensions.width}' × {baseDimensions.length}' model
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={handleBack}>
          Back: Model Selection
        </Button>
        <Button onClick={handleNext}>Next: Options & Upgrades</Button>
      </div>
    </div>
  )
}
