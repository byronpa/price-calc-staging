"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { wvbColors, colorsByCategory, defaultColorSelections } from "@/data/color-options"
import { useQuote } from "@/context/quote-context"
import { Info, Lock } from "lucide-react"

export function BuildingDimensionsStep() {
  const { state, dispatch } = useQuote()
  const [dimensions, setDimensions] = useState({
    width: state.dimensions.width ?? state.product?.baseDimensions.width ?? 0,
    length: state.dimensions.length ?? state.product?.baseDimensions.length ?? 0,
    wallHeight: state.dimensions.wallHeight ?? state.product?.baseDimensions.height ?? 0,
  })
  const [isCustomSize, setIsCustomSize] = useState(!!state.customSize)
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>({
    roof: defaultColorSelections.roof,
    siding: defaultColorSelections.siding,
    trim: defaultColorSelections.trim,
    interiorFloor: defaultColorSelections.interiorFloor,
    interiorWall: defaultColorSelections.interiorWall,
    interiorTrim: defaultColorSelections.interiorTrim,
    cabinet: defaultColorSelections.cabinet,
    counterTop: defaultColorSelections.counterTop,
    deck: defaultColorSelections.deck,
    skirting: defaultColorSelections.skirting,
  })
  const [deckEnabled, setDeckEnabled] = useState((state.options || []).some((o) => o.id === "deck-addition"))
  const [deckWidth, setDeckWidth] = useState<number>(8)
  const [deckLength, setDeckLength] = useState<number>(8)
  const [skirtingEnabled, setSkirtingEnabled] = useState((state.options || []).some((o) => o.id === "skirting"))

  // Check if dimensions should be locked (for stock tiny homes)
  const isDimensionsLocked = () => {
    const isTinyHome = state.product?.productType === "tiny-homes"
    const isStockTinyHome = isTinyHome && !state.product?.name.toLowerCase().includes("custom")
    // Allow unlocking when custom checkbox is selected
    return isStockTinyHome && !isCustomSize
  }

  const removeOptionById = (id: string) => {
    const existing = state.options || []
    dispatch({ type: "SET_OPTIONS", payload: existing.filter((o) => o.id !== id) as any })
  }

  const addOrUpdateDeckOption = (width: number, length: number) => {
    const existing = state.options || []
    const updated = existing.filter((o) => o.id !== "deck-addition")
    updated.push({
      id: "deck-addition",
      name: `Deck (${width}' x ${length}')`,
      price: 0,
      category: "exterior",
      productTypes: [state.product?.productType || ""],
      selected: true,
      description: "Deck added from Dimensions step",
      quantity: 1,
    } as any)
    dispatch({ type: "SET_OPTIONS", payload: updated as any })
  }

  const addOrUpdateSkirtingOption = () => {
    const existing = state.options || []
    const updated = existing.filter((o) => o.id !== "skirting")
    updated.push({
      id: "skirting",
      name: "Skirting",
      price: 0,
      category: "exterior",
      productTypes: [state.product?.productType || ""],
      selected: true,
      description: "Skirting added from Dimensions step",
      quantity: 1,
    } as any)
    dispatch({ type: "SET_OPTIONS", payload: updated as any })
  }

  const handleDimensionChange = (field: string, value: string) => {
    if (isDimensionsLocked()) return // Don't allow changes for locked dimensions

    const numValue = Number.parseFloat(value) || 0
    const updated = { ...dimensions, [field]: numValue }
    setDimensions(updated)
    dispatch({ type: "SET_DIMENSIONS", payload: updated })
    // Keep deck option name updated when dimensions change
    if (deckEnabled) {
      addOrUpdateDeckOption(deckWidth, deckLength)
    }
  }

  const revertToStandard = () => {
    if (!state.product) return
    const baseDimensions = {
      width: state.product.baseDimensions.width,
      length: state.product.baseDimensions.length,
      wallHeight: state.product.baseDimensions.height,
    }
    setDimensions(baseDimensions)
    dispatch({ type: "SET_DIMENSIONS", payload: baseDimensions })
    setSelectedColors({
      roof: defaultColorSelections.roof,
      siding: defaultColorSelections.siding,
      trim: defaultColorSelections.trim,
      interiorFloor: defaultColorSelections.interiorFloor,
      interiorWall: defaultColorSelections.interiorWall,
      interiorTrim: defaultColorSelections.interiorTrim,
      cabinet: defaultColorSelections.cabinet,
      counterTop: defaultColorSelections.counterTop,
      deck: defaultColorSelections.deck,
      skirting: defaultColorSelections.skirting,
    })
    setDeckEnabled(false)
    setSkirtingEnabled(false)
    setDeckWidth(8)
    setDeckLength(8)
    dispatch({ type: "SET_OPTIONS", payload: [] })
  }

  const handleNext = () => {
    // Merge all color selections into options (dedup by id)
    const colorOptions = Object.entries(selectedColors)
      .map(([category, colorId]) => {
        const color = wvbColors.find((c) => c.id === colorId)
        return {
          id: `${category}-${colorId}`,
          name: `${color?.name} ${category.charAt(0).toUpperCase() + category.slice(1)}`,
          price: color?.price || 0,
          category: `${category}-color`,
          productTypes: [state.product?.productType || ""],
          selected: true,
          description: color?.description,
          quantity: 1,
        }
      })
      .filter(Boolean)

    const existing = state.options || []
    const mergedById: Record<string, any> = {}
    // Add decking/skirting selections as options
    const deckingOptions = deckEnabled
      ? [
          {
            id: `deck-addition`,
            name: `Deck (${deckWidth}' x ${deckLength}')`,
            price: 0,
            category: "exterior",
            productTypes: [state.product?.productType || ""],
            selected: true,
            description: "Deck added from Dimensions step",
            quantity: 1,
          },
        ]
      : []

    const skirtingOptions = skirtingEnabled
      ? [
          {
            id: `skirting`,
            name: "Skirting",
            price: 0,
            category: "exterior",
            productTypes: [state.product?.productType || ""],
            selected: true,
            description: "Skirting added from Dimensions step",
            quantity: 1,
          },
        ]
      : []

    for (const opt of [...existing, ...colorOptions, ...deckingOptions, ...skirtingOptions]) {
      mergedById[opt.id] = opt
    }
    const mergedOptions = Object.values(mergedById)

    dispatch({ type: "SET_OPTIONS", payload: mergedOptions as any })
    dispatch({ type: "SET_STEP", payload: isCustomSize ? 3 : 4 })
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 1 })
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
  const adjustedPrice = state.product
    ? Math.round(state.product.basePrice * sizeMultiplier * (isCustomSize ? 1.1 : 1))
    : 0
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
              <span>Dimensions</span>
              {isDimensionsLocked() && <Lock className="w-4 h-4 text-gray-500" />}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="custom-size"
                checked={isCustomSize}
                onCheckedChange={(c) => {
                  const checked = c === true
                  setIsCustomSize(checked)
                  dispatch({ type: "SET_CUSTOM_SIZE", payload: checked })
                  if (!checked) {
                    revertToStandard()
                  }
                }}
              />
              <Label htmlFor="custom-size">Use custom size (adds 10% to price)</Label>
            </div>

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

            {/* Decking & Skirting Section */}
            <div className="mt-6 space-y-4">
              <h4 className="font-semibold text-gray-900">Decking & Skirting</h4>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="deck-enabled"
                  checked={deckEnabled}
                  onCheckedChange={(c) => {
                    const enabled = c === true
                    setDeckEnabled(enabled)
                    if (enabled) {
                      addOrUpdateDeckOption(deckWidth, deckLength)
                    } else {
                      removeOptionById("deck-addition")
                    }
                  }}
                />
                <Label htmlFor="deck-enabled">Add Deck</Label>
              </div>
              {deckEnabled && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-6">
                  <div>
                    <Label htmlFor="deck-width">Deck Width (feet)</Label>
                    <Input
                      id="deck-width"
                      type="number"
                      min="4"
                      max="40"
                      step="2"
                      value={deckWidth.toString()}
                      onChange={(e) => {
                        const v = Number.parseFloat(e.target.value) || 0
                        setDeckWidth(v)
                        addOrUpdateDeckOption(v, deckLength)
                      }}
                    />
                  </div>
                  <div>
                    <Label htmlFor="deck-length">Deck Length (feet)</Label>
                    <Input
                      id="deck-length"
                      type="number"
                      min="4"
                      max="60"
                      step="2"
                      value={deckLength.toString()}
                      onChange={(e) => {
                        const v = Number.parseFloat(e.target.value) || 0
                        setDeckLength(v)
                        addOrUpdateDeckOption(deckWidth, v)
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="skirting-enabled"
                  checked={skirtingEnabled}
                  onCheckedChange={(c) => {
                    const enabled = c === true
                    setSkirtingEnabled(enabled)
                    if (enabled) {
                      addOrUpdateSkirtingOption()
                    } else {
                      removeOptionById("skirting")
                    }
                  }}
                />
                <Label htmlFor="skirting-enabled">Add Skirting</Label>
              </div>
            </div>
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
              {isCustomSize && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Custom Size Surcharge (10%):</span>
                  <span className="font-semibold text-red-600">
                    +${Math.round((state.product?.basePrice || 0) * sizeMultiplier * 0.1).toLocaleString()}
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

            {/* Standard Features (Tiny Homes) */}
            {state.product?.productType === "tiny-homes" && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Standard Features</h4>
                <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                  <li>Fully finished interior with insulation and drywall</li>
                  <li>Complete kitchen with cabinets, countertops, and sink</li>
                  <li>Bathroom with shower, vanity, and toilet</li>
                  <li>Electrical package with panel, outlets, and lighting</li>
                  <li>HVAC-ready with venting; mini-split available as option</li>
                  <li>Energy-efficient windows and exterior door</li>
                  <li>Durable roofing and siding per model specs</li>
                  <li>Luxury vinyl plank main flooring</li>
                  <li>Loft as shown per model</li>
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Exterior Colors */
      }
      <Card>
        <CardHeader>
          <CardTitle>Exterior Colors</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label className="stellar-subheading">Roof Color</Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {colorsByCategory.roof.map((color) => (
                <button
                  key={`roof-${color.id}`}
                  onClick={() => setSelectedColors((prev) => ({ ...prev, roof: color.id }))}
                  className={`flex flex-col items-center space-y-2 p-2 rounded-lg border-2 transition-all ${
                    selectedColors.roof === color.id ? "border-wv-red bg-wv-red/10" : "border-gray-200 hover:border-wv-red/50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full border-2 border-gray-300" style={{ backgroundColor: color.hexCode }} />
                  <span className="text-xs text-center font-medium">{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label className="stellar-subheading">Siding Color</Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {colorsByCategory.siding.map((color) => (
                <button
                  key={`siding-${color.id}`}
                  onClick={() => setSelectedColors((prev) => ({ ...prev, siding: color.id }))}
                  className={`flex flex-col items-center space-y-2 p-2 rounded-lg border-2 transition-all ${
                    selectedColors.siding === color.id ? "border-wv-red bg-wv-red/10" : "border-gray-200 hover:border-wv-red/50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full border-2 border-gray-300" style={{ backgroundColor: color.hexCode }} />
                  <span className="text-xs text-center font-medium">{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label className="stellar-subheading">Trim Color</Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {colorsByCategory.trim.map((color) => (
                <button
                  key={`trim-${color.id}`}
                  onClick={() => setSelectedColors((prev) => ({ ...prev, trim: color.id }))}
                  className={`flex flex-col items-center space-y-2 p-2 rounded-lg border-2 transition-all ${
                    selectedColors.trim === color.id ? "border-wv-red bg-wv-red/10" : "border-gray-200 hover:border-wv-red/50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full border-2 border-gray-300" style={{ backgroundColor: color.hexCode }} />
                  <span className="text-xs text-center font-medium">{color.name}</span>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Interior & Extras Colors */}
      <Card>
        <CardHeader>
          <CardTitle>Interior & Extras Colors</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Interior Floor */}
          <div className="space-y-3">
            <Label className="stellar-subheading">Interior Floor Color</Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {colorsByCategory.interiorFloor.map((color) => (
                <button
                  key={`interiorFloor-${color.id}`}
                  onClick={() => setSelectedColors((prev) => ({ ...prev, interiorFloor: color.id }))}
                  className={`flex flex-col items-center space-y-2 p-2 rounded-lg border-2 transition-all ${
                    selectedColors.interiorFloor === color.id ? "border-wv-red bg-wv-red/10" : "border-gray-200 hover:border-wv-red/50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full border-2 border-gray-300" style={{ backgroundColor: color.hexCode }} />
                  <span className="text-xs text-center font-medium">{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interior Wall */}
          <div className="space-y-3">
            <Label className="stellar-subheading">Interior Wall Color</Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {colorsByCategory.interiorWall.map((color) => (
                <button
                  key={`interiorWall-${color.id}`}
                  onClick={() => setSelectedColors((prev) => ({ ...prev, interiorWall: color.id }))}
                  className={`flex flex-col items-center space-y-2 p-2 rounded-lg border-2 transition-all ${
                    selectedColors.interiorWall === color.id ? "border-wv-red bg-wv-red/10" : "border-gray-200 hover:border-wv-red/50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full border-2 border-gray-300" style={{ backgroundColor: color.hexCode }} />
                  <span className="text-xs text-center font-medium">{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interior Trim */}
          <div className="space-y-3">
            <Label className="stellar-subheading">Interior Trim Color</Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {colorsByCategory.interiorTrim.map((color) => (
                <button
                  key={`interiorTrim-${color.id}`}
                  onClick={() => setSelectedColors((prev) => ({ ...prev, interiorTrim: color.id }))}
                  className={`flex flex-col items-center space-y-2 p-2 rounded-lg border-2 transition-all ${
                    selectedColors.interiorTrim === color.id ? "border-wv-red bg-wv-red/10" : "border-gray-200 hover:border-wv-red/50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full border-2 border-gray-300" style={{ backgroundColor: color.hexCode }} />
                  <span className="text-xs text-center font-medium">{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Cabinet Color */}
          <div className="space-y-3">
            <Label className="stellar-subheading">Cabinet Color</Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {colorsByCategory.cabinet.map((color) => (
                <button
                  key={`cabinet-${color.id}`}
                  onClick={() => setSelectedColors((prev) => ({ ...prev, cabinet: color.id }))}
                  className={`flex flex-col items-center space-y-2 p-2 rounded-lg border-2 transition-all ${
                    selectedColors.cabinet === color.id ? "border-wv-red bg-wv-red/10" : "border-gray-200 hover:border-wv-red/50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full border-2 border-gray-300" style={{ backgroundColor: color.hexCode }} />
                  <span className="text-xs text-center font-medium">{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Counter Top Color */}
          <div className="space-y-3">
            <Label className="stellar-subheading">Counter Top Color</Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {colorsByCategory.counterTop.map((color) => (
                <button
                  key={`counterTop-${color.id}`}
                  onClick={() => setSelectedColors((prev) => ({ ...prev, counterTop: color.id }))}
                  className={`flex flex-col items-center space-y-2 p-2 rounded-lg border-2 transition-all ${
                    selectedColors.counterTop === color.id ? "border-wv-red bg-wv-red/10" : "border-gray-200 hover:border-wv-red/50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full border-2 border-gray-300" style={{ backgroundColor: color.hexCode }} />
                  <span className="text-xs text-center font-medium">{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Deck Color */}
          <div className="space-y-3">
            <Label className="stellar-subheading">Deck Color</Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {colorsByCategory.deck.map((color) => (
                <button
                  key={`deck-${color.id}`}
                  onClick={() => setSelectedColors((prev) => ({ ...prev, deck: color.id }))}
                  className={`flex flex-col items-center space-y-2 p-2 rounded-lg border-2 transition-all ${
                    selectedColors.deck === color.id ? "border-wv-red bg-wv-red/10" : "border-gray-200 hover:border-wv-red/50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full border-2 border-gray-300" style={{ backgroundColor: color.hexCode }} />
                  <span className="text-xs text-center font-medium">{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Skirting Color */}
          <div className="space-y-3">
            <Label className="stellar-subheading">Skirting Color</Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {colorsByCategory.skirting.map((color) => (
                <button
                  key={`skirting-${color.id}`}
                  onClick={() => setSelectedColors((prev) => ({ ...prev, skirting: color.id }))}
                  className={`flex flex-col items-center space-y-2 p-2 rounded-lg border-2 transition-all ${
                    selectedColors.skirting === color.id ? "border-wv-red bg-wv-red/10" : "border-gray-200 hover:border-wv-red/50"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full border-2 border-gray-300" style={{ backgroundColor: color.hexCode }} />
                  <span className="text-xs text-center font-medium">{color.name}</span>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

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
