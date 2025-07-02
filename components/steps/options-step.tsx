"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { useQuote } from "@/context/quote-context"
import { tinyHomeOptions, calculateTinyHomeOptionPrice, type TinyHomeOption } from "@/data/tiny-home-options"
import { availableOptions } from "@/data/wolf-valley-products"

export function OptionsStep() {
  const { state, dispatch } = useQuote()
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, { option: TinyHomeOption; quantity: number; package?: string }>
  >({})

  // Use tiny home options for tiny homes, regular options for others
  const isUsingTinyHomeOptions = state.selectedProductType === "tiny-homes"

  const relevantOptions = isUsingTinyHomeOptions
    ? tinyHomeOptions
    : availableOptions.filter((option) => option.productTypes.includes(state.selectedProductType || ""))

  // Group options by category
  const groupedOptions = relevantOptions.reduce(
    (acc, option) => {
      if (!acc[option.category]) {
        acc[option.category] = []
      }
      acc[option.category].push(option)
      return acc
    },
    {} as Record<string, any[]>,
  )

  const handleOptionToggle = (optionId: string) => {
    if (isUsingTinyHomeOptions) {
      const option = tinyHomeOptions.find((opt) => opt.id === optionId)
      if (!option) return

      const isSelected = selectedOptions[optionId]

      if (isSelected) {
        const newOptions = { ...selectedOptions }
        delete newOptions[optionId]
        setSelectedOptions(newOptions)
      } else {
        setSelectedOptions({
          ...selectedOptions,
          [optionId]: {
            option,
            quantity: option.defaultQuantity || 1,
          },
        })
      }
    } else {
      // Handle regular options
      const option = availableOptions.find((opt) => opt.id === optionId)
      if (!option) return

      const isSelected = state.options.some((opt) => opt.id === optionId)
      let updatedOptions

      if (isSelected) {
        updatedOptions = state.options.filter((opt) => opt.id !== optionId)
      } else {
        updatedOptions = [...state.options, { ...option, selected: true }]
      }

      dispatch({ type: "SET_OPTIONS", payload: updatedOptions })
    }
  }

  const handleQuantityChange = (optionId: string, quantity: number) => {
    if (selectedOptions[optionId]) {
      setSelectedOptions({
        ...selectedOptions,
        [optionId]: {
          ...selectedOptions[optionId],
          quantity: Math.max(0, quantity),
        },
      })
    }
  }

  const handlePackageChange = (optionId: string, packageName: string) => {
    if (selectedOptions[optionId]) {
      setSelectedOptions({
        ...selectedOptions,
        [optionId]: {
          ...selectedOptions[optionId],
          package: packageName,
        },
      })
    }
  }

  const calculateOptionPrice = (optionId: string): number => {
    if (!isUsingTinyHomeOptions) return 0

    const selected = selectedOptions[optionId]
    if (!selected) return 0

    const dimensions = state.dimensions
      ? {
          width: state.dimensions.width ?? state.product?.baseDimensions.width ?? 0,
          length: state.dimensions.length ?? state.product?.baseDimensions.length ?? 0,
          wallHeight: state.dimensions.wallHeight ?? state.product?.baseDimensions.height ?? 0,
        }
      : undefined

    return calculateTinyHomeOptionPrice(selected.option, selected.quantity, dimensions)
  }

  const totalOptionsPrice = isUsingTinyHomeOptions
    ? Object.keys(selectedOptions).reduce((sum, optionId) => {
        return sum + calculateOptionPrice(optionId)
      }, 0)
    : state.options.reduce((sum, option) => sum + option.price, 0)

  const handleNext = () => {
    if (isUsingTinyHomeOptions) {
      // Convert selected options to the format expected by the context
      const options = Object.values(selectedOptions).map(({ option, quantity, package: pkg }) => {
        const dimensions = state.dimensions
          ? {
              width: state.dimensions.width ?? state.product?.baseDimensions.width ?? 0,
              length: state.dimensions.length ?? state.product?.baseDimensions.length ?? 0,
              wallHeight: state.dimensions.wallHeight ?? state.product?.baseDimensions.height ?? 0,
            }
          : undefined

        return {
          id: option.id,
          name: pkg ? `${option.name} (${pkg})` : option.name,
          price: calculateTinyHomeOptionPrice(option, quantity, dimensions),
          category: option.category,
          productTypes: ["tiny-homes"],
          selected: true,
          description: option.description,
        }
      })

      dispatch({ type: "SET_OPTIONS", payload: options })
    }

    dispatch({ type: "SET_STEP", payload: 5 })
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 3 })
  }

  const getCategoryTitle = (category: string) => {
    const titles: Record<string, string> = {
      electrical: "Electrical Systems",
      hvac: "HVAC Systems",
      "wall-finish": "Wall Finishes",
      plumbing: "Plumbing & Fixtures",
      flooring: "Flooring Options",
      ceiling: "Ceiling Finishes",
      kitchen: "Kitchen Cabinets & Countertops",
      engineering: "Engineering Plans",
      exterior: "Exterior Upgrades",
      interior: "Interior Finishes",
      appliances: "Appliances",
      utilities: "Utilities",
      warranty: "Warranty",
      windows: "Windows",
      doors: "Doors",
      insulation: "Insulation",
      siding: "Siding",
      storage: "Storage",
      gates: "Gates & Access",
      foundation: "Foundation",
    }
    return titles[category] || category.charAt(0).toUpperCase() + category.slice(1)
  }

  const getCategoryTotal = (category: string): number => {
    if (!isUsingTinyHomeOptions) return 0

    return Object.keys(selectedOptions)
      .filter((optionId) => selectedOptions[optionId].option.category === category)
      .reduce((sum, optionId) => sum + calculateOptionPrice(optionId), 0)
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

  if (isUsingTinyHomeOptions) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Tiny Home Options & Upgrades</h2>
          <p className="text-gray-600">Customize your {state.product?.name} with detailed options</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Options Selection */}
          <div className="lg:col-span-2 space-y-4">
            <Accordion type="multiple" className="w-full">
              {Object.entries(groupedOptions).map(([category, options]) => (
                <AccordionItem key={category} value={category}>
                  <AccordionTrigger className="text-left">
                    <div className="flex items-center justify-between w-full mr-4">
                      <span className="font-semibold">{getCategoryTitle(category)}</span>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{options.length} options</Badge>
                        {getCategoryTotal(category) > 0 && (
                          <Badge variant="default" className="bg-green-600">
                            ${getCategoryTotal(category).toLocaleString()}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4 pt-4">
                      {options.map((option: TinyHomeOption) => {
                        const isSelected = selectedOptions[option.id]
                        const optionPrice = calculateOptionPrice(option.id)

                        return (
                          <div
                            key={option.id}
                            className={`p-4 rounded-lg border transition-colors ${
                              isSelected ? "bg-blue-50 border-blue-200" : "bg-white border-gray-200 hover:bg-gray-50"
                            }`}
                          >
                            <div className="flex items-start space-x-3">
                              <Checkbox
                                id={option.id}
                                checked={!!isSelected}
                                onCheckedChange={() => handleOptionToggle(option.id)}
                                className="mt-1"
                              />
                              <div className="flex-1 min-w-0 space-y-3">
                                <div className="flex items-center justify-between">
                                  <label
                                    htmlFor={option.id}
                                    className="text-sm font-medium text-gray-900 cursor-pointer"
                                  >
                                    {option.name}
                                  </label>
                                  <span className="text-sm font-semibold text-green-600">
                                    {isSelected
                                      ? `$${optionPrice.toLocaleString()}`
                                      : `$${option.unitPrice.toLocaleString()}/${option.unit}`}
                                  </span>
                                </div>

                                {option.description && <p className="text-sm text-gray-500">{option.description}</p>}

                                {isSelected && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {/* Quantity Input */}
                                    {option.calculatedBy !== "sqft" && (
                                      <div>
                                        <Label htmlFor={`${option.id}-quantity`} className="text-xs">
                                          Quantity ({option.unit})
                                        </Label>
                                        <Input
                                          id={`${option.id}-quantity`}
                                          type="number"
                                          min="0"
                                          value={isSelected.quantity}
                                          onChange={(e) => handleQuantityChange(option.id, Number(e.target.value))}
                                          className="mt-1"
                                        />
                                      </div>
                                    )}

                                    {/* Package Selection */}
                                    {option.packages && (
                                      <div>
                                        <Label htmlFor={`${option.id}-package`} className="text-xs">
                                          Package Type
                                        </Label>
                                        <Select
                                          value={isSelected.package || ""}
                                          onValueChange={(value) => handlePackageChange(option.id, value)}
                                        >
                                          <SelectTrigger className="mt-1">
                                            <SelectValue placeholder="Select package" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            {option.packages.map((pkg) => (
                                              <SelectItem key={pkg} value={pkg}>
                                                {pkg}
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Calculated by square footage notice */}
                                {option.calculatedBy === "sqft" && (
                                  <p className="text-xs text-blue-600">
                                    * Price calculated based on building dimensions ({state.dimensions?.width || 0}' ×{" "}
                                    {state.dimensions?.length || 0}' ={" "}
                                    {(state.dimensions?.width || 0) * (state.dimensions?.length || 0)} sq ft)
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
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

                {Object.keys(selectedOptions).length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Selected Options:</h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {Object.entries(selectedOptions).map(([optionId, { option, quantity, package: pkg }]) => (
                        <div key={optionId} className="flex justify-between text-sm">
                          <span className="text-gray-600 truncate pr-2">
                            {pkg ? `${option.name} (${pkg})` : option.name}
                            {quantity > 1 && ` × ${quantity}`}
                          </span>
                          <span className="font-medium text-green-600">
                            ${calculateOptionPrice(optionId).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Note</h4>
                  <p className="text-sm text-blue-700">
                    Prices include materials and installation. Some options may affect delivery timeline. Engineering
                    plans required for all tiny homes.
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

  // Regular options for non-tiny homes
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
                  {options.map((option: any) => {
                    const isSelected = state.options.some((opt) => opt.id === option.id)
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

              {state.options.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Selected Options:</h4>
                  <div className="space-y-2">
                    {state.options.map((option) => (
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
