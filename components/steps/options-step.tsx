"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { useQuote } from "@/context/quote-context"
import { availableOptions } from "@/data/wolf-valley-products"

export function OptionsStep() {
  const { state, dispatch } = useQuote()
  const [selectedOptions, setSelectedOptions] = useState<any[]>([])

  // Filter options based on selected product type
  const relevantOptions = availableOptions.filter((option) => option.productTypes.includes(state.selectedProductType))

  // Group options by category
  const optionCategories = relevantOptions.reduce(
    (acc, option) => {
      if (!acc[option.category]) {
        acc[option.category] = []
      }
      acc[option.category].push(option)
      return acc
    },
    {} as Record<string, any[]>,
  )

  // Category configurations
  const categoryConfig = {
    exterior: { name: "Exterior Options", type: "single" },
    "windows-doors": { name: "Windows & Doors", type: "multiple" },
    insulation: { name: "Insulation", type: "single" },
    electrical: { name: "Electrical", type: "single" },
    plumbing: { name: "Plumbing", type: "single" },
    flooring: { name: "Flooring", type: "single" },
    hvac: { name: "HVAC", type: "single" },
    storage: { name: "Storage Options", type: "multiple" },
    foundation: { name: "Foundation", type: "single" },
    utilities: { name: "Utilities", type: "multiple" },
  }

  useEffect(() => {
    // Initialize with required options selected
    const initialOptions = relevantOptions.map((option) => ({
      ...option,
      selected: option.required || false,
    }))
    setSelectedOptions(initialOptions)
  }, [state.selectedProductType])

  const handleOptionToggle = (optionId: string, category: string) => {
    const categoryType = categoryConfig[category as keyof typeof categoryConfig]?.type || "multiple"

    setSelectedOptions((prev) => {
      if (categoryType === "single") {
        // For single-select categories, unselect all others in the same category
        return prev.map((opt) => ({
          ...opt,
          selected: opt.category === category ? opt.id === optionId : opt.selected,
        }))
      } else {
        // For multi-select categories, toggle the specific option
        return prev.map((opt) => (opt.id === optionId ? { ...opt, selected: !opt.selected } : opt))
      }
    })
  }

  const handleNext = () => {
    dispatch({ type: "SET_OPTIONS", payload: selectedOptions })
    dispatch({ type: "SET_STEP", payload: 5 }) // Changed from 5 to 5
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 3 }) // Changed from 3 to 3
  }

  const totalOptionsPrice = selectedOptions.filter((opt) => opt.selected).reduce((sum, opt) => sum + opt.price, 0)

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Options & Upgrades</h2>
        <p className="text-gray-600">Customize your {state.product?.name}</p>
      </div>

      <div className="space-y-6">
        {Object.entries(optionCategories).map(([categoryKey, options]) => {
          const categoryInfo = categoryConfig[categoryKey as keyof typeof categoryConfig]
          if (!categoryInfo) return null

          const isSingle = categoryInfo.type === "single"

          return (
            <Card key={categoryKey}>
              <CardHeader>
                <CardTitle className="text-lg">{categoryInfo.name}</CardTitle>
              </CardHeader>
              <CardContent>
                {isSingle ? (
                  <RadioGroup
                    value={selectedOptions.find((opt) => opt.category === categoryKey && opt.selected)?.id || "none"}
                    onValueChange={(value) => {
                      if (value !== "none") {
                        handleOptionToggle(value, categoryKey)
                      }
                    }}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="none" id={`${categoryKey}-none`} />
                      <Label htmlFor={`${categoryKey}-none`}>None</Label>
                    </div>
                    {options.map((option) => (
                      <div key={option.id} className="flex items-center space-x-2">
                        <RadioGroupItem value={option.id} id={option.id} />
                        <Label htmlFor={option.id} className="flex-1 cursor-pointer">
                          <div className="flex justify-between items-center">
                            <div>
                              <span className="font-medium">{option.name}</span>
                              {option.description && <p className="text-sm text-gray-500">{option.description}</p>}
                            </div>
                            <span className="text-green-600 font-semibold">
                              {option.price === 0 ? "Included" : `+$${option.price.toLocaleString()}`}
                            </span>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                ) : (
                  <div className="space-y-3">
                    {options.map((option) => {
                      const isSelected = selectedOptions.find((opt) => opt.id === option.id)?.selected || false
                      return (
                        <div
                          key={option.id}
                          className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50"
                        >
                          <Checkbox
                            id={option.id}
                            checked={isSelected}
                            onCheckedChange={() => handleOptionToggle(option.id, categoryKey)}
                            disabled={option.required}
                          />
                          <div className="flex-1">
                            <Label htmlFor={option.id} className="cursor-pointer">
                              <div className="flex justify-between items-center">
                                <div>
                                  <span className="font-medium">{option.name}</span>
                                  {option.description && <p className="text-sm text-gray-500">{option.description}</p>}
                                </div>
                                <span className="text-green-600 font-semibold">
                                  {option.price === 0 ? "Included" : `+$${option.price.toLocaleString()}`}
                                </span>
                              </div>
                            </Label>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-lg">Total Options Price:</span>
            <span className="text-2xl font-bold text-blue-600">${totalOptionsPrice.toLocaleString()}</span>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={handleBack}>
          Back: Building Dimensions
        </Button>
        <Button onClick={handleNext}>Next: Pricing & Delivery</Button>
      </div>
    </div>
  )
}
