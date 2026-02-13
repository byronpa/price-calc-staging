"use client"

import { useState, useEffect } from "react"
import { useQuote } from "@/context/quote-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calculator, Truck, Home, CreditCard, AlertCircle, Wrench, Award, Zap } from "lucide-react"
import { optionsForQuoteDisplay } from "@/types/quote"

// Tax rates by state
const TAX_RATES: Record<string, number> = {
  TX: 8.25,
  CA: 7.25,
  NY: 8.0,
  FL: 6.0,
  WA: 6.5,
  OR: 0.0,
  MT: 0.0,
  NH: 0.0,
  DE: 0.0,
  // Add more states as needed, default to 6.5%
}

export function PricingStep() {
  const { state, dispatch } = useQuote()
  const initialRemoveFinish = state.pricing?.deletions?.finish || false
  const [paymentType, setPaymentType] = useState<"cash" | "financing" | "rto">("cash")
  const [discountPercent, setDiscountPercent] = useState(state.pricing?.discount || 0)
  const [downPayment, setDownPayment] = useState(state.pricing?.downPayment || 0)
  const [deliveryDistance, setDeliveryDistance] = useState(0)
  const [taxRate, setTaxRate] = useState(state.pricing?.taxRate || 0)
  const [includeOnsiteFee, setIncludeOnsiteFee] = useState(
    initialRemoveFinish && (state.pricing?.onsiteFee || 0) > 0,
  )
  const [onsiteFeePercent, setOnsiteFeePercent] = useState(state.pricing?.onsiteFeePercent || 10)
  const [certifiedBuild, setCertifiedBuild] = useState(state.certifiedBuild || false)
  const [rushBuild, setRushBuild] = useState(state.rushBuild || false)
  // Removal toggles (sequential) - initialize from saved state
  const [removeFinishPackage, setRemoveFinishPackage] = useState(initialRemoveFinish)
  const [removeInsulation, setRemoveInsulation] = useState(state.pricing?.deletions?.insulation || false)
  const [removeElectrical, setRemoveElectrical] = useState(state.pricing?.deletions?.electrical || false)
  const [removeInteriorFraming, setRemoveInteriorFraming] = useState(state.pricing?.deletions?.interior || false)

  // Reduction percentages (tweak as needed)
  const REDUCTION_PCT = {
    finishPackage: 15, // % of subtotal before fees
    insulation: 3,
    electrical: 4,
    interiorFraming: 5,
  }

  // Get tax rate for customer's state
  const getTaxRate = () => {
    const customerState = state.customer.state || "TX"
    return TAX_RATES[customerState] || 6.5 // Default to 6.5% if state not found
  }

  // Check if financing is available for this product type
  const isFinancingAvailable = () => {
    if (!state.product) return false
    const productType = state.product.productType
    return ["tiny-homes", "partials", "cabin-shells"].includes(productType)
  }

  // Check if RTO is available for this product type
  const isRTOAvailable = () => {
    if (!state.product) return false
    const overrideEnabled = removeFinishPackage && !includeOnsiteFee
    const productType = state.product.productType

    // RTO available for barns, sheds, loafing sheds, shells, and partials (without plumbing)
    if (["cabin-shells", "partials"].includes(productType)) {
      // For partials, check if plumbing options are selected
      if (productType === "partials") {
        const hasPlumbing = state.options?.some(
          (option) =>
            option.category === "Utilities" &&
            (option.name.toLowerCase().includes("plumbing") || option.name.toLowerCase().includes("septic")),
        )
        return !hasPlumbing || overrideEnabled
      }
      return true
    }
    return overrideEnabled
  }

  // Get maximum discount based on payment type
  const getMaxDiscount = () => {
    switch (paymentType) {
      case "cash":
        return 15
      case "financing":
        return 10
      case "rto":
        return 20
      default:
        return 0
    }
  }

  // Calculate base price from selected product and options
  const calculateBasePrice = () => {
    if (!state.product) return 0

    let basePrice = state.product.basePrice || 0

    // Apply dimension multiplier if dimensions are customized
    if (state.dimensions && state.product.baseDimensions) {
      const baseSqFt = state.product.baseDimensions.width * state.product.baseDimensions.length
      const currentSqFt =
        (state.dimensions.width || state.product.baseDimensions.width) *
        (state.dimensions.length || state.product.baseDimensions.length)
      const sizeMultiplier = baseSqFt > 0 ? currentSqFt / baseSqFt : 1
      basePrice = Math.round(basePrice * sizeMultiplier * (state.customSize ? 1.1 : 1))
    }

    return basePrice
  }

  const calculateSubtotalBeforeFees = () => {
    const basePrice = calculateBasePrice()
    const optionsTotal = state.options?.reduce((sum, option) => sum + (option.price || 0), 0) || 0
    return basePrice + optionsTotal - calculateReductionTotal(basePrice + optionsTotal)
  }

  // Calculate reductions
  const calculateReductionTotal = (subtotalBeforeFees: number) => {
    let reduction = 0
    if (removeFinishPackage) reduction += Math.round((subtotalBeforeFees * REDUCTION_PCT.finishPackage) / 100)
    if (removeInsulation) reduction += Math.round((subtotalBeforeFees * REDUCTION_PCT.insulation) / 100)
    if (removeElectrical) reduction += Math.round((subtotalBeforeFees * REDUCTION_PCT.electrical) / 100)
    if (removeInteriorFraming)
      reduction += Math.round((subtotalBeforeFees * REDUCTION_PCT.interiorFraming) / 100)
    return reduction
  }

  const getReductionBreakouts = (subtotalBeforeFees: number) => {
    return {
      finish: removeFinishPackage ? Math.round((subtotalBeforeFees * REDUCTION_PCT.finishPackage) / 100) : 0,
      insulation: removeInsulation ? Math.round((subtotalBeforeFees * REDUCTION_PCT.insulation) / 100) : 0,
      electrical: removeElectrical ? Math.round((subtotalBeforeFees * REDUCTION_PCT.electrical) / 100) : 0,
      interior: removeInteriorFraming
        ? Math.round((subtotalBeforeFees * REDUCTION_PCT.interiorFraming) / 100)
        : 0,
    }
  }

  // Calculate delivery price based on updated distance rules
  const calculateDeliveryPrice = () => {
    if (deliveryDistance <= 150) return 0 // Free delivery up to 150 miles
    return (deliveryDistance - 150) * 20 // $20 per mile over 150 miles
  }

  // Calculate onsite fee (percentage of base building + options price)
  const calculateOnsiteFee = () => {
    if (!includeOnsiteFee) return 0
    const basePrice = calculateBasePrice()
    const optionsTotal = state.options?.reduce((sum, option) => sum + (option.price || 0), 0) || 0
    return Math.round((basePrice + optionsTotal) * (onsiteFeePercent / 100))
  }

  // Calculate discount amount - only apply to base product price
  const calculateDiscountAmount = () => {
    const basePrice = calculateBasePrice()
    // Only apply discount to base building price, not options
    return Math.round(basePrice * (discountPercent / 100))
  }

  // Calculate subtotal (base price with discount + options)
  const calculateSubtotal = () => {
    const basePrice = calculateBasePrice()
    const optionsTotal = state.options?.reduce((sum, option) => sum + (option.price || 0), 0) || 0
    const subtotalBeforeFees = basePrice + optionsTotal
    const reductions = calculateReductionTotal(subtotalBeforeFees)
    const discountedBasePrice = basePrice - calculateDiscountAmount()
    return discountedBasePrice + optionsTotal - reductions
  }

  // Calculate certified build fee
  const calculateCertifiedBuildFee = () => {
    if (!certifiedBuild || !state.product?.certifiedBuildPercent) return 0
    const subtotal = calculateSubtotal()
    return Math.round(subtotal * (state.product.certifiedBuildPercent / 100))
  }

  // Calculate rush build fee
  const calculateRushBuildFee = () => {
    if (!rushBuild) return 0
    const subtotalWithCertified = calculateSubtotal() + calculateCertifiedBuildFee()
    const rushPercent = 11 // Default 11% for rush build
    return Math.round(subtotalWithCertified * (rushPercent / 100))
  }

  // Calculate tax amount - ONLY on taxable items (excludes delivery and onsite fee)
  const calculateTaxAmount = () => {
    const taxableAmount = calculateSubtotal() + calculateCertifiedBuildFee() + calculateRushBuildFee()
    return Math.round(taxableAmount * (taxRate / 100))
  }

  // Calculate total
  const calculateTotal = () => {
    const subtotal = calculateSubtotal()
    const certifiedFee = calculateCertifiedBuildFee()
    const rushFee = calculateRushBuildFee()
    const delivery = calculateDeliveryPrice() // Non-taxable
    const onsiteFee = calculateOnsiteFee() // Non-taxable
    const tax = calculateTaxAmount() // Only on taxable items
    return subtotal + certifiedFee + rushFee + delivery + onsiteFee + tax - downPayment
  }

  // Calculate monthly payment for rent-to-own
  const calculateMonthlyPayment = () => {
    if (paymentType !== "rto") return 0
    const total = calculateTotal()
    return Math.round((total * 1.2) / 60) // 60 months with 20% markup
  }

  // Calculate monthly payment for financing
  const calculateFinancingPayment = () => {
    if (paymentType !== "financing") return 0
    const total = calculateTotal()
    const monthlyRate = 0.08 / 12 // 8% APR
    const months = 60
    return Math.round(
      (total * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1),
    )
  }

  const handlePaymentTypeChange = (value: string) => {
    const newPaymentType = value as "cash" | "financing" | "rto"
    setPaymentType(newPaymentType)

    // Reset discount if it exceeds the new limit
    const maxDiscount = getMaxDiscount()
    if (discountPercent > maxDiscount) {
      setDiscountPercent(maxDiscount)
    }
  }

  const handleDiscountChange = (value: number) => {
    const maxDiscount = getMaxDiscount()
    setDiscountPercent(Math.min(value, maxDiscount))
  }

  const handleCertifiedBuildChange = (checked: boolean) => {
    setCertifiedBuild(checked)
    dispatch({ type: "SET_CERTIFIED_BUILD", payload: checked })
  }

  const handleRushBuildChange = (checked: boolean) => {
    setRushBuild(checked)
    dispatch({ type: "SET_RUSH_BUILD", payload: checked })
  }

  useEffect(() => {
    if (!removeFinishPackage && includeOnsiteFee) {
      setIncludeOnsiteFee(false)
    }
  }, [removeFinishPackage, includeOnsiteFee])

  const handleNext = () => {
    dispatch({
      type: "SET_PRICING",
      payload: {
        subtotal: calculateSubtotal(),
        discount: discountPercent,
        discountAmount: calculateDiscountAmount(),
        deliveryPrice: calculateDeliveryPrice(),
        onsiteFee: calculateOnsiteFee(),
        onsiteFeePercent: includeOnsiteFee ? onsiteFeePercent : 0,
        certifiedBuildFee: calculateCertifiedBuildFee(),
        certifiedBuildPercent: certifiedBuild ? state.product?.certifiedBuildPercent : 0,
        rushBuildFee: calculateRushBuildFee(),
        rushBuildPercent: rushBuild ? 11 : 0,
        taxRate: taxRate,
        taxAmount: calculateTaxAmount(),
        total: calculateTotal(),
        downPayment,
        deletions: {
          finish: removeFinishPackage,
          insulation: removeInsulation,
          electrical: removeElectrical,
          interior: removeInteriorFraming,
        },
      },
    })

    dispatch({
      type: "SET_RTO",
      payload: {
        enabled: paymentType === "rto",
        downPayment,
        monthlyPayment: paymentType === "rto" ? calculateMonthlyPayment() : calculateFinancingPayment(),
        term: 60,
        interestRate: paymentType === "rto" ? 20 : 8,
        totalOfPayments: paymentType === "rto" ? calculateMonthlyPayment() * 60 : calculateFinancingPayment() * 60,
      },
    })

    dispatch({
      type: "SET_STEP",
      payload: state.currentStep + 1,
    })
  }

  const handleBack = () => {
    // If we're in step 4 (Pricing) and customSize is false, skip step 3 (Options) and go to step 2 (Dimensions)
    const previousStep = state.currentStep === 4 && !state.customSize ? 2 : state.currentStep - 1
    dispatch({
      type: "SET_STEP",
      payload: previousStep,
    })
  }

  const canProceed = state.product && state.dimensions

  // Set initial tax rate after component mounts
  useEffect(() => {
    setTaxRate(getTaxRate())
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2">
          <Calculator className="w-6 h-6 text-wv-red" />
          <h2 className="stellar-heading text-2xl text-wv-navy">Pricing & Payment</h2>
        </div>
        <p className="stellar-body text-wv-gray">Review pricing details and configure payment options</p>
      </div>

      {/* Quote Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Home className="w-5 h-5" />
            <span>Quote Summary</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Selected Product */}
          {state.product && (
            <div className="flex justify-between items-center">
              <span className="stellar-body">
                {state.product.name} (
                {state.buildType === "fully-finished"
                  ? "Fully Finished"
                  : state.buildType === "partial"
                    ? "Partial Build"
                    : "Shell Only"}
                )
                {state.dimensions && (
                  <span className="text-wv-gray ml-2">
                    ({state.dimensions.width || 0}' × {state.dimensions.length || 0}')
                  </span>
                )}
              </span>
              <span className="stellar-subheading">${calculateBasePrice().toLocaleString()}</span>
            </div>
          )}

          {/* Selected Options (exclude color-only options from display) */}
          {state.options && optionsForQuoteDisplay(state.options).length > 0 && (
            <div className="space-y-2">
              <div className="stellar-subheading text-wv-navy">Options & Upgrades:</div>
              {optionsForQuoteDisplay(state.options).map((option) => (
                <div key={option.id} className="flex justify-between items-center pl-4">
                  <span className="stellar-body text-sm">{option.name}</span>
                  <span className="stellar-body text-sm">${(option.price || 0).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}

          <Separator />

          {/* Certified Build and Deletions */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Award className="w-4 h-4" />
              <Label>Certified Build</Label>
            </div>
            {!removeFinishPackage && (
              <div className="flex items-center space-x-2">
                <Checkbox id="certified-build" checked={certifiedBuild} onCheckedChange={handleCertifiedBuildChange} />
                <Label htmlFor="certified-build">
                  Certified Build (+{state.product?.certifiedBuildPercent || 22}% of subtotal)
                </Label>
              </div>
            )}
            {certifiedBuild && !removeFinishPackage && (
              <div className="flex justify-between items-center">
                <span className="stellar-body">
                  Certified Build Fee ({state.product?.certifiedBuildPercent || 22}%):
                </span>
                <span className="stellar-subheading">${calculateCertifiedBuildFee().toLocaleString()}</span>
              </div>
            )}
            <Badge variant="secondary" className="text-blue-600">
              Certified builds meet enhanced quality standards
            </Badge>

            {/* Removal toggles (sequential) */}
            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remove-finish"
                    checked={removeFinishPackage}
                    onCheckedChange={(c) => {
                      const checked = c === true
                      setRemoveFinishPackage(checked)
                      if (checked) {
                        setCertifiedBuild(false)
                        dispatch({ type: "SET_CERTIFIED_BUILD", payload: false })
                  } else {
                    setIncludeOnsiteFee(false)
                      }
                    }}
                  />
                  <Label htmlFor="remove-finish">Delete Finish Package</Label>
                </div>
                {removeFinishPackage && (
                  <span className="text-sm font-semibold text-red-600">-
                    {getReductionBreakouts(calculateBasePrice() + (state.options?.reduce((s,o)=>s+(o.price||0),0)||0)).finish.toLocaleString()}
                  </span>
                )}
              </div>

              {removeFinishPackage && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remove-insulation"
                      checked={removeInsulation}
                      onCheckedChange={(c) => setRemoveInsulation(c === true)}
                    />
                    <Label htmlFor="remove-insulation">Delete Insulation</Label>
                  </div>
                  {removeInsulation && (
                    <span className="text-sm font-semibold text-red-600">-
                      {getReductionBreakouts(calculateBasePrice() + (state.options?.reduce((s,o)=>s+(o.price||0),0)||0)).insulation.toLocaleString()}
                    </span>
                  )}
                </div>
              )}

              {removeFinishPackage && removeInsulation && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remove-electrical"
                      checked={removeElectrical}
                      onCheckedChange={(c) => setRemoveElectrical(c === true)}
                    />
                    <Label htmlFor="remove-electrical">Delete Electrical</Label>
                  </div>
                  {removeElectrical && (
                    <span className="text-sm font-semibold text-red-600">-
                      {getReductionBreakouts(calculateBasePrice() + (state.options?.reduce((s,o)=>s+(o.price||0),0)||0)).electrical.toLocaleString()}
                    </span>
                  )}
                </div>
              )}

              {removeFinishPackage && removeInsulation && removeElectrical && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remove-interior"
                      checked={removeInteriorFraming}
                      onCheckedChange={(c) => setRemoveInteriorFraming(c === true)}
                    />
                    <Label htmlFor="remove-interior">Delete Interior Framing</Label>
                  </div>
                  {removeInteriorFraming && (
                    <span className="text-sm font-semibold text-red-600">-
                      {getReductionBreakouts(calculateBasePrice() + (state.options?.reduce((s,o)=>s+(o.price||0),0)||0)).interior.toLocaleString()}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Rush Build Checkbox */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4" />
              <Label>Rush Build/Delivery</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="rush-build" checked={rushBuild} onCheckedChange={handleRushBuildChange} />
              <Label htmlFor="rush-build">Rush Build/Delivery (+11% of subtotal after certified build)</Label>
            </div>
            {rushBuild && (
              <div className="flex justify-between items-center">
                <span className="stellar-body">Rush Build/Delivery Fee (11%):</span>
                <span className="stellar-subheading">${calculateRushBuildFee().toLocaleString()}</span>
              </div>
            )}
            <Badge variant="secondary" className="text-orange-600">
              Expedited build and delivery timeline
            </Badge>
          </div>

          <Separator />

          {/* Delivery */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Truck className="w-4 h-4" />
              <Label htmlFor="delivery-distance">Delivery Distance (miles from Itasca, TX)</Label>
            </div>
            <Input
              id="delivery-distance"
              type="number"
              value={deliveryDistance}
              onChange={(e) => setDeliveryDistance(Number(e.target.value))}
              placeholder="Enter distance from Itasca, TX"
              min="0"
            />
            <div className="flex justify-between items-center">
              <span className="stellar-body">Delivery (Non-Taxable):</span>
              <span className="stellar-subheading">${calculateDeliveryPrice().toLocaleString()}</span>
            </div>
            {deliveryDistance <= 150 && (
              <Badge variant="secondary" className="text-green-600">
                Free delivery within 150 miles
              </Badge>
            )}
            {deliveryDistance > 150 && (
              <Badge variant="secondary" className="text-orange-600">
                ${((deliveryDistance - 150) * 20).toLocaleString()} for {deliveryDistance - 150} miles over 150
              </Badge>
            )}
          </div>

          <Separator />

          {/* Onsite Fee */}
          {removeFinishPackage && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Wrench className="w-4 h-4" />
                <Label>Onsite Fee (Non-Taxable)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="include-onsite-fee"
                  checked={includeOnsiteFee}
                  onCheckedChange={(checked) => setIncludeOnsiteFee(checked as boolean)}
                />
                <Label htmlFor="include-onsite-fee">Include onsite fee</Label>
              </div>
              {includeOnsiteFee && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Input
                      type="number"
                      value={onsiteFeePercent}
                      onChange={(e) => setOnsiteFeePercent(Number(e.target.value))}
                      placeholder="Onsite fee percentage"
                      min="0"
                      max="25"
                      className="w-20"
                    />
                    <span className="stellar-body">% of building + options price</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="stellar-body">Onsite Fee ({onsiteFeePercent}% - Non-Taxable):</span>
                    <span className="stellar-subheading">${calculateOnsiteFee().toLocaleString()}</span>
                  </div>
                  <Badge variant="secondary" className="text-blue-600">
                    Onsite fees are not subject to sales tax
                  </Badge>
                </div>
              )}
            </div>
          )}

          <Separator />

          {/* Tax Rate */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Label htmlFor="tax-rate">Tax Rate (%) - {state.customer.state || "TX"}</Label>
            </div>
            <Input
              id="tax-rate"
              type="number"
              value={taxRate}
              onChange={(e) => setTaxRate(Number(e.target.value))}
              placeholder="Enter tax rate"
              min="0"
              max="15"
              step="0.1"
            />
            <Badge variant="secondary" className="text-blue-600">
              Default rate for {state.customer.state || "TX"}: {getTaxRate()}%
            </Badge>
            <Badge variant="secondary" className="text-amber-600">
              Tax applies to building + options + certified + rush fees (not delivery or onsite fees)
            </Badge>
          </div>

          <Separator />

          {/* Discount */}
          <div className="space-y-3">
            <Label htmlFor="discount">Sales Rep Discount (%)</Label>
            <div className="flex items-center space-x-2">
              <Input
                id="discount"
                type="number"
                value={discountPercent}
                onChange={(e) => handleDiscountChange(Number(e.target.value))}
                placeholder="Enter discount percentage"
                min="0"
                max={getMaxDiscount()}
              />
              <Badge variant="outline">Max: {getMaxDiscount()}%</Badge>
            </div>
            {discountPercent > 0 && (
              <div className="flex justify-between items-center text-green-600">
                <span className="stellar-body">Discount ({discountPercent}% on base price only):</span>
                <span className="stellar-subheading">-${calculateDiscountAmount().toLocaleString()}</span>
              </div>
            )}
            <Badge variant="secondary" className="text-amber-600">
              Discount applies only to base building price, not options or fees
            </Badge>
          </div>

          <Separator />

          {/* Totals */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="stellar-body">Base Building Price:</span>
              <span className="stellar-subheading">${calculateBasePrice().toLocaleString()}</span>
            </div>
            {state.options && state.options.length > 0 && (
              <div className="flex justify-between">
                <span className="stellar-body">Options & Upgrades:</span>
                <span className="stellar-subheading">
                  ${(state.options?.reduce((sum, option) => sum + (option.price || 0), 0) || 0).toLocaleString()}
                </span>
              </div>
            )}
            {/* Reductions Breakdown */}
            {(() => {
              const optionsTotal = state.options?.reduce((sum, option) => sum + (option.price || 0), 0) || 0
              const preReductions = calculateBasePrice() + optionsTotal
              const r = getReductionBreakouts(preReductions)
              const any = r.finish || r.insulation || r.electrical || r.interior
              if (!any) return null
              return (
                <div className="space-y-1">
                  {r.finish > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span className="stellar-body">Delete Finish Package:</span>
                      <span className="stellar-subheading">-{r.finish.toLocaleString()}</span>
                    </div>
                  )}
                  {r.insulation > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span className="stellar-body">Delete Insulation:</span>
                      <span className="stellar-subheading">-{r.insulation.toLocaleString()}</span>
                    </div>
                  )}
                  {r.electrical > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span className="stellar-body">Delete Electrical:</span>
                      <span className="stellar-subheading">-{r.electrical.toLocaleString()}</span>
                    </div>
                  )}
                  {r.interior > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span className="stellar-body">Delete Interior Framing:</span>
                      <span className="stellar-subheading">-{r.interior.toLocaleString()}</span>
                    </div>
                  )}
                </div>
              )
            })()}
            {discountPercent > 0 && (
              <div className="flex justify-between text-green-600">
                <span className="stellar-body">Discount ({discountPercent}% on base price only):</span>
                <span className="stellar-subheading">-${calculateDiscountAmount().toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="stellar-body">Subtotal (Before Fees):</span>
              <span className="stellar-subheading">${calculateSubtotal().toLocaleString()}</span>
            </div>
            {certifiedBuild && (
              <div className="flex justify-between">
                <span className="stellar-body">
                  Certified Build Fee ({state.product?.certifiedBuildPercent || 22}%):
                </span>
                <span className="stellar-subheading">${calculateCertifiedBuildFee().toLocaleString()}</span>
              </div>
            )}
            {rushBuild && (
              <div className="flex justify-between">
                <span className="stellar-body">Rush Build/Delivery Fee (11%):</span>
                <span className="stellar-subheading">${calculateRushBuildFee().toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="stellar-body">Delivery (Non-Taxable):</span>
              <span className="stellar-subheading">${calculateDeliveryPrice().toLocaleString()}</span>
            </div>
            {includeOnsiteFee && (
              <div className="flex justify-between">
                <span className="stellar-body">Onsite Fee (Non-Taxable):</span>
                <span className="stellar-subheading">${calculateOnsiteFee().toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="stellar-body">
                Tax ({taxRate}% on taxable items - {state.customer.state || "TX"}):
              </span>
              <span className="stellar-subheading">${calculateTaxAmount().toLocaleString()}</span>
            </div>
            {downPayment > 0 && (
              <div className="flex justify-between text-green-600">
                <span className="stellar-body">Down Payment:</span>
                <span className="stellar-subheading">-${downPayment.toLocaleString()}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between text-lg">
              <span className="stellar-subheading text-wv-navy">Total:</span>
              <span className="stellar-subheading text-wv-red">${calculateTotal().toLocaleString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CreditCard className="w-5 h-5" />
            <span>Payment Options</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Payment Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="payment-type">Payment Type</Label>
            <Select value={paymentType} onValueChange={handlePaymentTypeChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select payment type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">Cash Payment</SelectItem>
                {isFinancingAvailable() && <SelectItem value="financing">Financing (8% APR, 60 months)</SelectItem>}
                {isRTOAvailable() && <SelectItem value="rto">Rent-to-Own (60 months)</SelectItem>}
              </SelectContent>
            </Select>

            {/* Payment Type Restrictions */}
            {!isFinancingAvailable() && (
              <div className="flex items-center space-x-2 text-amber-600 text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>Financing not available for this product type</span>
              </div>
            )}
            {!isRTOAvailable() && (
              <div className="flex items-center space-x-2 text-amber-600 text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>
                  {(() => {
                    const hasPlumbing =
                      state.product?.productType === "partials" &&
                      state.options?.some(
                        (option) =>
                          option.category === "Utilities" &&
                          (option.name.toLowerCase().includes("plumbing") ||
                            option.name.toLowerCase().includes("septic")),
                      )
                    if (!removeFinishPackage) {
                      return "Delete Finish Package to enable RTO"
                    }
                    if (includeOnsiteFee) {
                      return "Disable onsite fee to enable RTO"
                    }
                    if (hasPlumbing) {
                      return "RTO not available for partials with plumbing"
                    }
                    return "RTO not available for this product type"
                  })()}
                </span>
              </div>
            )}
          </div>

          {/* Down Payment */}
          <div className="space-y-2">
            <Label htmlFor="down-payment">Down Payment (Optional)</Label>
            <Input
              id="down-payment"
              type="number"
              value={downPayment}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              placeholder="Enter down payment amount"
              min="0"
              max={
                calculateSubtotal() +
                calculateCertifiedBuildFee() +
                calculateRushBuildFee() +
                calculateDeliveryPrice() +
                calculateOnsiteFee() +
                calculateTaxAmount()
              }
            />
          </div>

          {/* Payment Details */}
          {paymentType === "financing" && (
            <div className="bg-blue-50 p-4 rounded-lg space-y-2">
              <div className="stellar-subheading text-wv-navy">Financing Details:</div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Monthly Payment:</span>
                  <span className="font-semibold">${calculateFinancingPayment().toLocaleString()}/month</span>
                </div>
                <div className="flex justify-between">
                  <span>Term:</span>
                  <span>60 months</span>
                </div>
                <div className="flex justify-between">
                  <span>APR:</span>
                  <span>8.0%</span>
                </div>
                <div className="flex justify-between">
                  <span>Total of Payments:</span>
                  <span>${(calculateFinancingPayment() * 60).toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {paymentType === "rto" && (
            <div className="bg-purple-50 p-4 rounded-lg space-y-2">
              <div className="stellar-subheading text-wv-navy">Rent-to-Own Details:</div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Monthly Payment:</span>
                  <span className="font-semibold">${calculateMonthlyPayment().toLocaleString()}/month</span>
                </div>
                <div className="flex justify-between">
                  <span>Term:</span>
                  <span>60 months</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Cost:</span>
                  <span>${(calculateMonthlyPayment() * 60).toLocaleString()}</span>
                </div>
              </div>
              <div className="text-xs text-wv-gray mt-2">
                * Rent-to-own includes a 20% financing fee. You own the building after 60 payments.
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={handleBack} className="stellar-button-outline bg-transparent">
          Back
        </Button>
        <Button onClick={handleNext} disabled={!canProceed} className="stellar-button-primary">
          Next
        </Button>
      </div>
    </div>
  )
}

export default PricingStep
