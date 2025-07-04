"use client"

import { useState } from "react"
import { useQuote } from "@/context/quote-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Settings } from "lucide-react"
import { tinyHomeOptions } from "@/data/tiny-home-options"
import { shedOptions } from "@/data/shed-options"
import { cabinShellOptions } from "@/data/cabin-shell-options"
import { partialsOptions } from "@/data/partials-options"
import type { QuoteOption } from "@/types/quote"
import type { CheckedState } from "@radix-ui/react-checkbox"
import { wvbColors, colorsByCategory, defaultColorSelections } from "@/data/color-options"

export function OptionsStep() {
  const { state, dispatch } = useQuote()
  const basePrice = state.product?.basePrice ?? 0
  const [selectedOptions, setSelectedOptions] = useState<QuoteOption[]>(state.options || [])
  const [customParameters, setCustomParameters] = useState<Record<string, number>>({})
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>({
    roof: defaultColorSelections.roof,
    siding: defaultColorSelections.siding,
    trim: defaultColorSelections.trim,
  })

  // Get available options based on product type
  const getAvailableOptions = () => {
    if (!state.product) return []

    switch (state.product.productType) {
      case "tiny-homes":
        return tinyHomeOptions
      case "sheds":
        return shedOptions
      case "cabin-shells":
        return cabinShellOptions
      case "partials":
        return partialsOptions
      default:
        return []
    }
  }

  const availableOptions = getAvailableOptions()

  // Convert to QuoteOption format and group by category
  const convertToQuoteOption = (option: any): QuoteOption => ({
    id: option.id,
    name: option.name,
    price: option.unitPrice || option.basePrice || 0,
    category: option.category,
    productTypes: [state.product?.productType || ""],
    selected: false,
    description: option.description,
  })

  const groupedOptions = availableOptions.reduce(
    (groups, option) => {
      const quoteOption = convertToQuoteOption(option)
      const category = quoteOption.category
      if (!groups[category]) {
        groups[category] = []
      }
      groups[category].push(quoteOption)
      return groups
    },
    {} as Record<string, QuoteOption[]>,
  )

  // Calculate price for an option (handles custom parameters)
  const calculateOptionPrice = (option: QuoteOption) => {
    if (option.id === "delivery-service" && customParameters.deliveryMiles) {
      return 500 + customParameters.deliveryMiles * 3 // Base $500 + $3/mile
    }
    if (option.id === "excavation-service" && customParameters.excavationHours) {
      return customParameters.excavationHours * 150 // $150/hour
    }
    if (option.id === "site-leveling" && state.dimensions?.width && state.dimensions?.length) {
      const sqft = state.dimensions.width * state.dimensions.length
      return sqft * 2 // $2 per sq ft
    }
    if (option.id === "gravel-pad" && state.dimensions?.width && state.dimensions?.length) {
      const sqft = state.dimensions.width * state.dimensions.length
      return sqft * 3 // $3 per sq ft
    }
    if (option.id === "temporary-fencing" && customParameters.fencingFeet) {
      return customParameters.fencingFeet * 8 // $8 per linear foot
    }

    return option.price ?? (option as any).unitPrice ?? 0
  }

  // Handle option selection
  const handleOptionToggle = (option: QuoteOption, checked: CheckedState) => {
    const isSelected = checked === true
    const updatedOption = {
      ...option,
      selected: isSelected,
      price: calculateOptionPrice(option),
    }

    if (isSelected) {
      setSelectedOptions((prev) => [...prev.filter((o) => o.id !== option.id), updatedOption])
    } else {
      setSelectedOptions((prev) => prev.filter((o) => o.id !== option.id))
      // Remove custom parameter when option is deselected
      if (option.id === "delivery-service") {
        setCustomParameters((prev) => ({ ...prev, deliveryMiles: 0 }))
      }
      if (option.id === "excavation-service") {
        setCustomParameters((prev) => ({ ...prev, excavationHours: 0 }))
      }
      if (option.id === "temporary-fencing") {
        setCustomParameters((prev) => ({ ...prev, fencingFeet: 0 }))
      }
    }
  }

  // Handle custom parameter changes
  const handleParameterChange = (optionId: string, parameterKey: string, value: number) => {
    setCustomParameters((prev) => ({ ...prev, [parameterKey]: value }))

    // Update the option price
    const option = selectedOptions.find((o) => o.id === optionId)
    if (option) {
      const updatedOption = { ...option, price: calculateOptionPrice({ ...option, price: value }) }
      setSelectedOptions((prev) => prev.map((o) => (o.id === optionId ? updatedOption : o)))
    }
  }

  // Handle color selection
  const handleColorSelection = (category: string, colorId: string) => {
    setSelectedColors((prev) => ({ ...prev, [category]: colorId }))
  }

  // Get selected color for a category
  const getSelectedColor = (category: string) => {
    return wvbColors.find((color) => color.id === selectedColors[category])
  }

  // Calculate total for category
  const getCategoryTotal = (categoryOptions: QuoteOption[]) => {
    return categoryOptions
      .filter((option) => selectedOptions.some((s) => s.id === option.id))
      .reduce((sum, option) => {
        const sel = selectedOptions.find((s) => s.id === option.id)
        return sum + (sel?.price ?? 0)
      }, 0)
  }

  // Calculate grand total
  const getGrandTotal = () => {
    return selectedOptions.reduce((sum, option) => sum + (option.price ?? 0), 0)
  }

  const handleNext = () => {
    // Add color selections to options
    const colorOptions = Object.entries(selectedColors)
      .map(([category, colorId]) => {
        const color = wvbColors.find((c) => c.id === colorId)
        return {
          id: colorId,
          name: `${color?.name} ${category.charAt(0).toUpperCase() + category.slice(1)}`,
          price: color?.price || 0,
          category: `${category}-color`,
          productTypes: ["tiny-homes", "cabin-shells", "sheds", "partials"],
          selected: true,
          description: color?.description,
        }
      })
      .filter(Boolean)

    const allSelectedOptions = [...selectedOptions, ...colorOptions]

    dispatch({
      type: "SET_OPTIONS",
      payload: allSelectedOptions,
    })
    dispatch({
      type: "SET_STEP",
      payload: state.currentStep + 1,
    })
  }

  const handleBack = () => {
    dispatch({
      type: "SET_STEP",
      payload: state.currentStep - 1,
    })
  }

  const isOptionSelected = (optionId: string) => {
    return selectedOptions.some((option) => option.id === optionId)
  }

  // Get count of selected options in a category
  const getCategorySelectedCount = (categoryOptions: QuoteOption[]) => {
    return categoryOptions.filter((option) => selectedOptions.some((s) => s.id === option.id)).length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2">
          <Settings className="w-6 h-6 text-wv-red" />
          <h2 className="stellar-heading text-2xl text-wv-navy">Options & Upgrades</h2>
        </div>
        <p className="stellar-body text-wv-gray">
          Customize your {state.product?.name} with additional options and services
        </p>
      </div>

      {/* Options Accordion */}
      <Accordion type="multiple" className="space-y-4">
        {/* Regular Options Categories */}
        {Object.entries(groupedOptions).map(([category, options]) => {
          const categoryTotal = getCategoryTotal(options)
          const selectedCount = getCategorySelectedCount(options)

          return (
            <AccordionItem key={category} value={category} className="border rounded-lg">
              <AccordionTrigger className="px-6 py-4 hover:no-underline">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center space-x-3">
                    <span className="stellar-subheading text-wv-navy">{category}</span>
                    {selectedCount > 0 && (
                      <Badge variant="outline" className="bg-wv-red/10 text-wv-red border-wv-red">
                        {selectedCount} selected
                      </Badge>
                    )}
                  </div>
                  {categoryTotal > 0 && (
                    <Badge variant="secondary" className="bg-wv-red text-white">
                      ${categoryTotal.toLocaleString()}
                    </Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4">
                <div className="space-y-4">
                  {options.map((option) => {
                    const isSelected = isOptionSelected(option.id)
                    const calculatedPrice = calculateOptionPrice(option)

                    return (
                      <div key={option.id} className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3 flex-1">
                            <Checkbox
                              id={option.id}
                              checked={isSelected}
                              onCheckedChange={(checked) => handleOptionToggle(option, checked)}
                            />
                            <div className="flex-1">
                              <Label htmlFor={option.id} className="stellar-body cursor-pointer">
                                {option.name}
                              </Label>
                              {option.description && <p className="text-sm text-wv-gray mt-1">{option.description}</p>}
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="stellar-subheading text-wv-red">
                              ${(calculatedPrice ?? 0).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {/* Custom Parameters */}
                        {isSelected && option.id === "delivery-service" && (
                          <div className="ml-6 space-y-2">
                            <Label htmlFor="delivery-miles">Delivery Distance (miles)</Label>
                            <Input
                              id="delivery-miles"
                              type="number"
                              value={customParameters.deliveryMiles || 0}
                              onChange={(e) =>
                                handleParameterChange(option.id, "deliveryMiles", Number(e.target.value))
                              }
                              placeholder="Enter miles"
                              min="0"
                            />
                            <p className="text-xs text-wv-gray">Base $500 + $3 per mile</p>
                          </div>
                        )}

                        {isSelected && option.id === "excavation-service" && (
                          <div className="ml-6 space-y-2">
                            <Label htmlFor="excavation-hours">Excavation Hours</Label>
                            <Input
                              id="excavation-hours"
                              type="number"
                              value={customParameters.excavationHours || 0}
                              onChange={(e) =>
                                handleParameterChange(option.id, "excavationHours", Number(e.target.value))
                              }
                              placeholder="Enter hours"
                              min="0"
                            />
                            <p className="text-xs text-wv-gray">$150 per hour</p>
                          </div>
                        )}

                        {isSelected && option.id === "temporary-fencing" && (
                          <div className="ml-6 space-y-2">
                            <Label htmlFor="fencing-feet">Fencing Length (linear feet)</Label>
                            <Input
                              id="fencing-feet"
                              type="number"
                              value={customParameters.fencingFeet || 0}
                              onChange={(e) => handleParameterChange(option.id, "fencingFeet", Number(e.target.value))}
                              placeholder="Enter linear feet"
                              min="0"
                            />
                            <p className="text-xs text-wv-gray">$8 per linear foot</p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </AccordionContent>
            </AccordionItem>
          )
        })}

        {/* Color Selection Accordion */}
        <AccordionItem value="exterior-colors" className="border rounded-lg">
          <AccordionTrigger className="px-6 py-4 hover:no-underline">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center space-x-3">
                <span className="stellar-subheading text-wv-navy">Exterior Colors</span>
                <Badge variant="outline" className="bg-wv-gold/10 text-wv-navy border-wv-gold">
                  3 selected
                </Badge>
              </div>
              <Badge variant="secondary" className="bg-wv-gold text-wv-navy">
                Included
              </Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-4">
            <div className="space-y-6">
              {/* Roof Color Selection */}
              <div className="space-y-3">
                <Label className="stellar-subheading text-wv-navy">Roof Color</Label>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {colorsByCategory.roof.map((color) => (
                    <button
                      key={color.id}
                      onClick={() => handleColorSelection("roof", color.id)}
                      className={`flex flex-col items-center space-y-2 p-2 rounded-lg border-2 transition-all ${
                        selectedColors.roof === color.id
                          ? "border-wv-red bg-wv-red/10"
                          : "border-gray-200 hover:border-wv-red/50"
                      }`}
                    >
                      <div
                        className="w-8 h-8 rounded-full border-2 border-gray-300"
                        style={{ backgroundColor: color.hexCode }}
                      />
                      <span className="text-xs text-center font-medium">{color.name}</span>
                    </button>
                  ))}
                </div>
                <p className="text-sm text-wv-gray">
                  Selected: <strong>{getSelectedColor("roof")?.name}</strong>
                </p>
              </div>

              {/* Siding Color Selection */}
              <div className="space-y-3">
                <Label className="stellar-subheading text-wv-navy">Siding Color</Label>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {colorsByCategory.siding.map((color) => (
                    <button
                      key={color.id}
                      onClick={() => handleColorSelection("siding", color.id)}
                      className={`flex flex-col items-center space-y-2 p-2 rounded-lg border-2 transition-all ${
                        selectedColors.siding === color.id
                          ? "border-wv-red bg-wv-red/10"
                          : "border-gray-200 hover:border-wv-red/50"
                      }`}
                    >
                      <div
                        className="w-8 h-8 rounded-full border-2 border-gray-300"
                        style={{ backgroundColor: color.hexCode }}
                      />
                      <span className="text-xs text-center font-medium">{color.name}</span>
                    </button>
                  ))}
                </div>
                <p className="text-sm text-wv-gray">
                  Selected: <strong>{getSelectedColor("siding")?.name}</strong>
                </p>
              </div>

              {/* Trim Color Selection */}
              <div className="space-y-3">
                <Label className="stellar-subheading text-wv-navy">Trim Color</Label>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {colorsByCategory.trim.map((color) => (
                    <button
                      key={color.id}
                      onClick={() => handleColorSelection("trim", color.id)}
                      className={`flex flex-col items-center space-y-2 p-2 rounded-lg border-2 transition-all ${
                        selectedColors.trim === color.id
                          ? "border-wv-red bg-wv-red/10"
                          : "border-gray-200 hover:border-wv-red/50"
                      }`}
                    >
                      <div
                        className="w-8 h-8 rounded-full border-2 border-gray-300"
                        style={{ backgroundColor: color.hexCode }}
                      />
                      <span className="text-xs text-center font-medium">{color.name}</span>
                    </button>
                  ))}
                </div>
                <p className="text-sm text-wv-gray">
                  Selected: <strong>{getSelectedColor("trim")?.name}</strong>
                </p>
              </div>

              {/* Color Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="stellar-subheading text-wv-navy mb-3">Your Color Selection</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-6 h-6 rounded-full border-2 border-gray-300"
                      style={{ backgroundColor: getSelectedColor("roof")?.hexCode }}
                    />
                    <div>
                      <p className="text-sm font-medium">Roof</p>
                      <p className="text-xs text-wv-gray">{getSelectedColor("roof")?.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-6 h-6 rounded-full border-2 border-gray-300"
                      style={{ backgroundColor: getSelectedColor("siding")?.hexCode }}
                    />
                    <div>
                      <p className="text-sm font-medium">Siding</p>
                      <p className="text-xs text-wv-gray">{getSelectedColor("siding")?.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-6 h-6 rounded-full border-2 border-gray-300"
                      style={{ backgroundColor: getSelectedColor("trim")?.hexCode }}
                    />
                    <div>
                      <p className="text-sm font-medium">Trim</p>
                      <p className="text-xs text-wv-gray">{getSelectedColor("trim")?.name}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Total Summary */}
      {selectedOptions.length > 0 && (
        <Card className="bg-wv-navy text-white">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <span className="stellar-subheading">Total Options & Upgrades:</span>
              <span className="stellar-heading text-2xl text-wv-gold">${getGrandTotal().toLocaleString()}</span>
            </div>
            <div className="mt-2 text-sm opacity-90">
              {selectedOptions.length} option{selectedOptions.length !== 1 ? "s" : ""} selected
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={handleBack} className="stellar-button-outline bg-transparent">
          Back
        </Button>
        <Button onClick={handleNext} className="stellar-button-primary">
          Continue to Pricing
        </Button>
      </div>
    </div>
  )
}

// Export both named and default
export default OptionsStep
