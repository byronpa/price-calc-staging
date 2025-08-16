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
import { tinyHomeOptions, calculateTinyHomeOptionPrice } from "@/data/tiny-home-options"
import { shedOptions, calculateShedOptionPrice } from "@/data/shed-options"
import { cabinShellOptions, calculateCabinShellOptionPrice } from "@/data/cabin-shell-options"
import { partialsOptions, calculatePartialsOptionPrice } from "@/data/partials-options"
import type { QuoteOption } from "@/types/quote"
import type { CheckedState } from "@radix-ui/react-checkbox"
import { wvbColors, colorsByCategory, defaultColorSelections } from "@/data/color-options"

export function OptionsStep() {
  const { state, dispatch } = useQuote()
  const basePrice = state.product?.basePrice ?? 0
  const [selectedOptions, setSelectedOptions] = useState<QuoteOption[]>(state.options || [])
  const [optionQuantities, setOptionQuantities] = useState<Record<string, number>>({})
  const [customParameters, setCustomParameters] = useState<Record<string, number>>({})
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>({
    roof: defaultColorSelections.roof,
    siding: defaultColorSelections.siding,
    trim: defaultColorSelections.trim,
  })

  // Options that don't support quantity multiplication (one-time or fixed options)
  const fixedQuantityOptions = [
    "delivery-service",
    "excavation-service",
    "site-leveling",
    "gravel-pad",
    "temporary-fencing",
    "electrical-hookup",
    "plumbing-hookup",
    "hvac-installation",
    "foundation-prep",
    "permit-assistance",

    // Tiny Home package-based options
    "luxury-vinyl-plank",
    "hardwood-flooring",
    "tile-flooring",
    "granite-countertops",
    "stainless-appliances",
    "custom-cabinets",
    "luxury-bathroom",
    "walk-in-shower",
    "tankless-water-heater",
    "solar-package",
    "upgraded-windows",
    "covered-porch",
    "deck-addition",
    "smart-home-package",
    "security-system",
    "loft-storage",
    "built-in-storage",
    "spray-foam-insulation",

    // Shed package options
    "build-on-site",
    "monolithic-concrete-slab",
    "select-fill-delivery",
    "steel-frame-axles",
    "fireplace-package",

    // Cabin Shell package options
    "engineered-plans-new",
    "engineered-plans-repeat",
    "engineered-plans-reverse-minor",
    "wood-staircase-package",
    "36in-black-spiral-stair",
    "loft-pulldown-ladder",

    // Partials package options
    "basic-electrical-package",
    "standard-electrical-package",
    "premium-electrical-package",
    "basic-plumbing-package",
    "standard-plumbing-package",
    "spray-foam-insulation",
    "installation-service",
  ]

  // Options that are calculated by square footage or linear feet (don't need quantity input)
  const calculatedOptions = [
    // Tiny Home calculated options
    "main-floor-vinyl-plank",
    "main-floor-rolled-vinyl",
    "main-floor-pergo",
    "loft-floor-vinyl-plank",
    "loft-floor-pergo",
    "ceiling-corrugated-metal",
    "ceiling-shiplap-clear",
    "ceiling-tongue-groove-clear",
    "ceiling-shiplap-painted",
    "ceiling-tongue-groove-painted",
    "ceiling-textured-drywall",
    "plybead-pine-clear",
    "shiplap-pine-clear",
    "tongue-groove-pine-clear",
    "plybead-pine-painted",
    "shiplap-pine-painted",
    "textured-drywall",
    "frp-wall-panel",
    "countertop-formica",
    "countertop-granite",
    "countertop-butcher-block",
    "vanity-top-formica",
    "vanity-top-granite",

    // Kitchen and bathroom cabinets (linear foot based)
    "kitchen-hickory-base-economy",
    "kitchen-hickory-wall-economy",
    "kitchen-oak-base-economy",
    "kitchen-oak-wall-economy",
    "kitchen-oak-raised-base-clear",
    "kitchen-oak-raised-wall-clear",
    "kitchen-oak-shaker-base-clear",
    "kitchen-oak-shaker-wall-clear",
    "kitchen-oak-raised-base-stained",
    "kitchen-oak-raised-wall-stained",
    "kitchen-oak-shaker-base-stained",
    "kitchen-oak-shaker-wall-stained",
    "kitchen-paint-raised-base",
    "kitchen-paint-raised-wall",
    "kitchen-paint-shaker-base",
    "kitchen-paint-shaker-wall",
    "vanity-oak-clear-base",
    "vanity-oak-stained-base",
    "vanity-paint-grade-base",
    "vanity-oak-shaker-clear",
    "vanity-oak-shaker-stained",
    "vanity-paint-shaker",

    // Shed calculated options
    "pressure-treated-plywood",
    "floor-joist-12oc",
    "interior-exterior-porch-floor-paint",
    "raise-walls-additional-foot",
    "custom-exterior-paint-color",
    "screened-porch",
    "upgrade-studs-2x6",
    "upgrade-studs-12oc",
    "vertical-lp-smartsiding",
    "horizontal-8inch-lap-siding",
    "board-batten-siding",
    "log-siding",
    "cypress-board-batten",
    "silver-tech-siding",
    "house-wrap",
    "osb-backer-board",

    // Cabin Shell calculated options
    "3-4-pressure-treated-plywood",
    "main-floor-vinyl-plank",
    "main-floor-rolled-vinyl",
    "main-floor-pergo-timber-craft",
    "loft-floor-vinyl-plank",
    "loft-floor-rolled-vinyl",
    "loft-floor-pergo-timber-craft",
    "corrugated-metal-ceiling",
    "1x8-shiplap-knotty-pine-ceiling-clear",
    "1x6-tongue-groove-knotty-pine-ceiling-clear",
    "1x8-shiplap-knotty-pine-ceiling-painted",
    "1x6-tongue-groove-knotty-pine-ceiling-painted",
    "textured-drywall-ceiling",
    "economy-plybead-knotty-pine-clear",
    "1x8-shiplap-knotty-pine-clear",
    "1x5-tongue-groove-knotty-pine-clear",
    "economy-plybead-knotty-pine-painted",
    "1x8-shiplap-knotty-pine-painted",
    "textured-drywall-painted",
    "frp-wall-panel",

    // Partials calculated options
    "concrete-slab-4inch",
    "concrete-slab-6inch",
    "pier-and-beam",
    "crawl-space",
    "floor-framing",
    "wall-framing",
    "roof-framing",
    "metal-roofing-29gauge",
    "metal-roofing-26gauge",
    "shingle-roofing",
    "lp-smartsiding-vertical",
    "lp-smartsiding-horizontal",
    "board-batten-siding",
    "fiberglass-insulation-walls",
    "fiberglass-insulation-ceiling",
    "subfloor-osb",
    "subfloor-plywood",
    "vinyl-flooring-package",
    "laminate-flooring-package",
    "drywall-walls",
    "drywall-ceiling",
  ]

  // Plumbing-related options that should be hidden for partial builds
  const plumbingOptions = [
    "plumbing-hookup",
    "basic-plumbing-package",
    "standard-plumbing-package",
    "luxury-bathroom",
    "walk-in-shower",
    "tankless-water-heater",
    "vanity-top-formica",
    "vanity-top-granite",
    "vanity-oak-clear-base",
    "vanity-oak-stained-base",
    "vanity-paint-grade-base",
    "vanity-oak-shaker-clear",
    "vanity-oak-shaker-stained",
    "vanity-paint-shaker",
  ]

  // Get available options based on product type and build type
  const getAvailableOptions = () => {
    if (!state.product) return []

    let options: any[] = []

    switch (state.product.productType) {
      case "tiny-homes":
        options = tinyHomeOptions
        break
      case "sheds":
        options = shedOptions
        break
      case "cabin-shells":
        options = cabinShellOptions
        break
      case "partials":
        options = partialsOptions
        break
      default:
        return []
    }

    // Filter options based on build type
    if (state.buildType === "shell") {
      // Shell builds have no options
      return []
    } else if (state.buildType === "partial") {
      // Partial builds exclude plumbing options
      options = options.filter((option) => !plumbingOptions.includes(option.id))
    }
    // Fully finished builds get all options

    return options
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
    isPlumbingOption: plumbingOptions.includes(option.id),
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

  // Check if an option supports quantity input
  const supportsQuantityInput = (optionId: string) => {
    return !fixedQuantityOptions.includes(optionId) && !calculatedOptions.includes(optionId)
  }

  // Calculate price for an option with proper multiplication
  const calculateOptionPrice = (option: QuoteOption, quantity = 1) => {
    const originalOption = availableOptions.find((o) => o.id === option.id)
    if (!originalOption) return option.price || 0

    const dimensions =
      state.dimensions?.width && state.dimensions?.length && state.dimensions?.wallHeight
        ? {
            width: state.dimensions.width,
            length: state.dimensions.length,
            wallHeight: state.dimensions.wallHeight,
          }
        : undefined

    // For calculated options (sqft, linft), don't multiply by quantity
    const effectiveQuantity = calculatedOptions.includes(option.id) ? quantity : quantity

    // Use the appropriate calculation function based on product type
    switch (state.product?.productType) {
      case "tiny-homes":
        return calculateTinyHomeOptionPrice(originalOption as any, effectiveQuantity, dimensions)
      case "sheds":
        return calculateShedOptionPrice
          ? calculateShedOptionPrice(originalOption as any, effectiveQuantity, dimensions)
          : (option.price || 0) * effectiveQuantity
      case "cabin-shells":
        return calculateCabinShellOptionPrice
          ? calculateCabinShellOptionPrice(originalOption as any, effectiveQuantity, dimensions)
          : (option.price || 0) * effectiveQuantity
      case "partials":
        return calculatePartialsOptionPrice
          ? calculatePartialsOptionPrice(originalOption as any, effectiveQuantity, dimensions, customParameters)
          : (option.price || 0) * effectiveQuantity
      default:
        return (option.price || 0) * effectiveQuantity
    }
  }

  // Handle option selection
  const handleOptionToggle = (option: QuoteOption, checked: CheckedState) => {
    const isSelected = checked === true
    const quantity = supportsQuantityInput(option.id)
      ? optionQuantities[option.id] || 1
      : calculatedOptions.includes(option.id)
        ? getDefaultQuantity(option.id)
        : 1
    const calculatedPrice = calculateOptionPrice(option, quantity)

    const updatedOption = {
      ...option,
      selected: isSelected,
      price: calculatedPrice,
      quantity: quantity, // Store quantity in the option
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

  // Handle quantity changes
  const handleQuantityChange = (optionId: string, quantity: number) => {
    setOptionQuantities((prev) => ({ ...prev, [optionId]: quantity }))

    // Update the selected option price
    const selectedOption = selectedOptions.find((o) => o.id === optionId)
    if (selectedOption) {
      const originalOption = availableOptions.find((o) => o.id === optionId)
      if (originalOption) {
        const newPrice = calculateOptionPrice(selectedOption, quantity)
        setSelectedOptions((prev) =>
          prev.map((o) => (o.id === optionId ? { ...o, price: newPrice, quantity: quantity } : o)),
        )
      }
    }
  }

  // Handle custom parameter changes
  const handleParameterChange = (optionId: string, parameterKey: string, value: number) => {
    setCustomParameters((prev) => ({ ...prev, [parameterKey]: value }))

    // Update the option price
    const option = selectedOptions.find((o) => o.id === optionId)
    if (option) {
      const quantity = supportsQuantityInput(optionId) ? optionQuantities[optionId] || 1 : 1
      const updatedOption = { ...option, price: calculateOptionPrice(option, quantity) }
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
          id: `${category}-${colorId}`, // Make unique key by combining category and colorId
          name: `${color?.name} ${category.charAt(0).toUpperCase() + category.slice(1)}`,
          price: color?.price || 0,
          category: `${category}-color`,
          productTypes: ["tiny-homes", "cabin-shells", "sheds", "partials"],
          selected: true,
          description: color?.description,
          quantity: 1,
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

  // Get default quantity for an option
  const getDefaultQuantity = (optionId: string) => {
    const originalOption = availableOptions.find((o) => o.id === optionId)
    return originalOption?.defaultQuantity || 1
  }

  // Get display name for category
  const getCategoryDisplayName = (category: string) => {
    const categoryNames: Record<string, string> = {
      // Common categories
      flooring: "Flooring (Per Sq Ft)",
      "flooring-packages": "Flooring Packages",
      "kitchen-cabinets": "Kitchen Cabinets (Per Lin Ft)",
      "kitchen-countertops": "Kitchen Countertops (Per Lin Ft of Base Cabinets)",
      "kitchen-packages": "Kitchen Packages",
      "wall-finish": "Wall Finishes (Per Sq Ft)",
      ceiling: "Ceiling Finishes (Per Sq Ft)",
      electrical: "Electrical",
      hvac: "HVAC",
      plumbing: "Plumbing & Vanities (Per Lin Ft of Base Cabinets)",
      bathroom: "Bathroom Packages",
      utilities: "Utilities",
      "windows-doors": "Windows & Doors",
      exterior: "Exterior Features",
      technology: "Technology",
      storage: "Storage Solutions",
      insulation: "Insulation & Efficiency",

      // Shed specific
      "animal-shelter": "Animal Shelter Features",
      construction: "Construction Options",
      foundation: "Foundation Options",
      delivery: "Delivery & Setup",
      walls: "Wall Upgrades (Per Wall Sq Ft)",
      siding: "Siding Options (Per Wall Sq Ft)",
      roofing: "Roofing Options",

      // Cabin Shell specific
      interior: "Interior Features",
      engineering: "Engineering & Plans",

      // Partials specific
      framing: "Framing (Per Sq Ft)",
      "electrical-packages": "Electrical Packages",
      "plumbing-packages": "Plumbing Packages",
      "insulation-packages": "Insulation Packages",
      "interior-finish": "Interior Finishes (Per Sq Ft)",
      services: "Services",
    }
    return categoryNames[category] || category.charAt(0).toUpperCase() + category.slice(1)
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
        {/* Build Type Indicator */}
        <div className="flex justify-center">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            Build Type:{" "}
            {state.buildType === "fully-finished"
              ? "Fully Finished"
              : state.buildType === "partial"
                ? "Partial Build"
                : "Shell Only"}
          </Badge>
        </div>
        {state.buildType === "shell" && (
          <div className="bg-amber-50 p-4 rounded-lg">
            <p className="text-amber-800 text-sm">
              Shell builds include structure only. No interior options are available for this build type.
            </p>
          </div>
        )}
        {state.buildType === "partial" && (
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-blue-800 text-sm">
              Partial builds exclude plumbing options. All other interior options are available.
            </p>
          </div>
        )}
      </div>

      {/* Options Accordion - Only show if not shell build */}
      {state.buildType !== "shell" && (
        <Accordion type="multiple" className="space-y-4">
          {/* Regular Options Categories */}
          {(Object.entries(groupedOptions) as [string, QuoteOption[]][]).map(([category, options]) => {
            const categoryTotal = getCategoryTotal(options)
            const selectedCount = getCategorySelectedCount(options)

            return (
              <AccordionItem key={category} value={category} className="border rounded-lg">
                <AccordionTrigger className="px-6 py-4 hover:no-underline">
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center space-x-3">
                      <span className="stellar-subheading text-wv-navy">{getCategoryDisplayName(category)}</span>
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
                      const quantity = supportsQuantityInput(option.id)
                        ? optionQuantities[option.id] || 1
                        : calculatedOptions.includes(option.id)
                          ? getDefaultQuantity(option.id)
                          : 1
                      const calculatedPrice = calculateOptionPrice(option, quantity)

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
                                {option.description && (
                                  <p className="text-sm text-wv-gray mt-1">{option.description}</p>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="stellar-subheading text-wv-red">
                                ${calculatedPrice.toLocaleString()}
                              </span>
                            </div>
                          </div>

                          {/* Quantity Input - Only show for options that support quantity input */}
                          {isSelected && supportsQuantityInput(option.id) && (
                            <div className="ml-6 flex items-center space-x-4">
                              <div className="flex items-center space-x-2">
                                <Label htmlFor={`qty-${option.id}`} className="text-sm">
                                  Quantity:
                                </Label>
                                <Input
                                  id={`qty-${option.id}`}
                                  type="number"
                                  value={quantity}
                                  onChange={(e) => handleQuantityChange(option.id, Number(e.target.value))}
                                  className="w-20 h-8"
                                  min="1"
                                  max="100"
                                />
                              </div>
                              <div className="text-sm text-wv-gray">
                                Unit Price: ${(calculatedPrice / quantity).toLocaleString()}
                              </div>
                            </div>
                          )}

                          {/* Show calculation info for sqft/linft options */}
                          {isSelected && calculatedOptions.includes(option.id) && (
                            <div className="ml-6 text-sm text-wv-gray">
                              {(() => {
                                const originalOption = availableOptions.find((o) => o.id === option.id)
                                if (originalOption?.calculatedBy === "sqft" && state.dimensions) {
                                  const sqft = (state.dimensions.width || 0) * (state.dimensions.length || 0)
                                  return `Calculated: ${sqft} sq ft × $${originalOption.unitPrice} = $${calculatedPrice.toLocaleString()}`
                                }
                                if (originalOption?.calculatedBy === "linft") {
                                  const linft = quantity
                                  return `Calculated: ${linft} lin ft × $${originalOption.unitPrice} = $${calculatedPrice.toLocaleString()}`
                                }
                                return null
                              })()}
                            </div>
                          )}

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
                                onChange={(e) =>
                                  handleParameterChange(option.id, "fencingFeet", Number(e.target.value))
                                }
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

          {/* Color Selection Accordion - Only show for non-shell builds */}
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
                        key={`roof-${color.id}`}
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
                        key={`siding-${color.id}`}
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
                        key={`trim-${color.id}`}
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
      )}

      {/* Total Summary - Only show if options are available */}
      {selectedOptions.length > 0 && state.buildType !== "shell" && (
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
