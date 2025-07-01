"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { useQuote } from "@/context/quote-context"
import { availableOptions } from "@/data/wolf-valley-products"

export function OptionsStep() {
  const { state, dispatch } = useQuote()
  const [selectedOptions, setSelectedOptions] = useState(state.options)

  // Filter options based on selected product type
  const relevantOptions = availableOptions.filter((option) =>
    option.productTypes.includes(state.selectedProductType || ""),
  )

  // Group options by category
  const groupedOptions = relevantOptions.reduce(
    (acc, option) => {
      if (!acc[option.category]) {
        acc[option.category] = []
      }
      acc[option.category].push(option)
      return acc
    },
    {} as Record<string, typeof availableOptions>,
  )

  const handleOptionToggle = (optionId: string) => {
    const option = availableOptions.find((opt) => opt.id === optionId)
    if (!option) return

    const isSelected = selectedOptions.some((opt) => opt.id === optionId)
    let updatedOptions

    if (isSelected) {
      updatedOptions = selectedOptions.filter((opt) => opt.id !== optionId)
    } else {
      updatedOptions = [...selectedOptions, { ...option, selected: true }]
    }

    setSelectedOptions(updatedOptions)
    dispatch({ type: "SET_OPTIONS", payload: updatedOptions })
  }

  const totalOptionsPrice = selectedOptions.reduce((sum, option) => sum + option.price, 0)

  const handleNext = () => {
    dispatch({ type: "SET_STEP", payload: 5 })
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 3 })
  }

  const getCategoryTitle = (category: string) => {
    const titles: Record<string, string> = {
      exterior: "Exterior Upgrades",
      interior: "Interior Finishes",
      appliances: "Appliances",
      utilities: "Utilities",
      warranty: "Warranty",
      windows: "Windows",
      doors: "Doors",
      insulation: "Insulation",
      siding: "Siding",
      electrical: "Electrical",
      storage: "Storage",
      gates: "Gates & Access",
      foundation: "Foundation",
    }
    return titles[category] || category.charAt(0).toUpperCase() + category.slice(1)
  }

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
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Options & Upgrades</h2>
        <p className="text-gray-600">Customize your {state.product?.name} with available options</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Options Selection */}
        <div className="lg:col-span-2 space-y-6">
          {Object.entries(groupedOptions).map(([category, options]) => (
            <Card key={category}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {getCategoryTitle(category)}
                  <Badge variant="outline">{options.length} available</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {options.map((option) => {
                    const isSelected = selectedOptions.some((opt) => opt.id === option.id)
                    return (
                      <div
                        key={option.id}
                        className={`flex items-start space-x-3 p-4 rounded-lg border transition-colors ${
                          isSelected ? "bg-blue-50 border-blue-200" : "bg-white border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        <Checkbox
                          id={option.id}
                          checked={isSelected}
                          onCheckedChange={() => handleOptionToggle(option.id)}
                          className="mt-1"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <label htmlFor={option.id} className="text-sm font-medium text-gray-900 cursor-pointer">
                              {option.name}
                            </label>
                            <span className="text-sm font-semibold text-green-600">
                              +${option.price.toLocaleString()}
                            </span>
                          </div>
                          {option.description && <p className="mt-1 text-sm text-gray-500">{option.description}</p>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          ))}

          {Object.keys(groupedOptions).length === 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-gray-500">No additional options available for {getProductTypeLabel()}s.</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Options Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Base Price:</span>
                  <span className="font-semibold">${state.product?.basePrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Selected Options:</span>
                  <span className="font-semibold">${totalOptionsPrice.toLocaleString()}</span>
                </div>
                <hr />
                <div className="flex justify-between text-lg">
                  <span className="font-semibold">Subtotal:</span>
                  <span className="font-bold text-green-600">
                    ${((state.product?.basePrice || 0) + totalOptionsPrice).toLocaleString()}
                  </span>
                </div>
              </div>

              {selectedOptions.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Selected Options:</h4>
                  <div className="space-y-2">
                    {selectedOptions.map((option) => (
                      <div key={option.id} className="flex justify-between text-sm">
                        <span className="text-gray-600 truncate pr-2">{option.name}</span>
                        <span className="font-medium text-green-600">+${option.price.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">Note</h4>
                <p className="text-sm text-blue-700">
                  Final pricing and availability subject to confirmation. Some options may affect delivery timeline.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={handleBack}>
          Back: Customize Dimensions
        </Button>
        <Button onClick={handleNext}>Next: Pricing & Delivery</Button>
      </div>
    </div>
  )
}
