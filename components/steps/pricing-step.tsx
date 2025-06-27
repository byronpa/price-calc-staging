"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useQuote } from "@/context/quote-context"
import { deliveryOptions } from "@/data/wolf-valley-products"

export function PricingStep() {
  const { state, dispatch } = useQuote()
  const [discount, setDiscount] = useState(state.pricing.discount || 0)
  const [taxRate, setTaxRate] = useState(state.pricing.taxRate || 6.5)
  const [selectedDelivery, setSelectedDelivery] = useState(state.delivery?.id || "pickup")
  const [deliveryDistance, setDeliveryDistance] = useState(0)
  const [rtoEnabled, setRtoEnabled] = useState(state.rto.enabled || false)
  const [rtoTerm, setRtoTerm] = useState(state.rto.term || 36)
  const [rtoInterestRate, setRtoInterestRate] = useState(state.rto.interestRate || 12)

  // Calculate adjusted base price based on dimensions
  const baseDimensions = state.product?.baseDimensions
  const currentDimensions = state.dimensions
  const baseSqFt = baseDimensions ? baseDimensions.width * baseDimensions.length : 0
  const currentSqFt = currentDimensions ? (currentDimensions.width || 0) * (currentDimensions.length || 0) : 0
  const sizeMultiplier = baseSqFt > 0 ? currentSqFt / baseSqFt : 1
  const adjustedBasePrice = state.product ? Math.round(state.product.basePrice * sizeMultiplier) : 0

  const optionsPrice = state.options.filter((opt) => opt.selected).reduce((sum, opt) => sum + opt.price, 0)

  // Calculate delivery price
  const delivery = deliveryOptions.find((d) => d.id === selectedDelivery)
  let deliveryPrice = 0
  if (delivery) {
    deliveryPrice = delivery.basePrice
    if (delivery.pricePerMile && deliveryDistance > 50) {
      deliveryPrice += (deliveryDistance - 50) * delivery.pricePerMile
    }
  }

  const subtotal = adjustedBasePrice + optionsPrice + deliveryPrice
  const discountAmount = (subtotal * discount) / 100
  const afterDiscount = subtotal - discountAmount
  const taxAmount = (afterDiscount * taxRate) / 100
  const total = afterDiscount + taxAmount

  // RTO Calculations
  const rtoDownPayment = total * 0.1 // 10% down payment
  const rtoFinanceAmount = total - rtoDownPayment
  const monthlyInterestRate = rtoInterestRate / 100 / 12
  const rtoMonthlyPayment =
    rtoFinanceAmount > 0 && monthlyInterestRate > 0
      ? (rtoFinanceAmount * (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, rtoTerm))) /
        (Math.pow(1 + monthlyInterestRate, rtoTerm) - 1)
      : 0
  const rtoTotalOfPayments = rtoDownPayment + rtoMonthlyPayment * rtoTerm

  useEffect(() => {
    dispatch({
      type: "SET_PRICING",
      payload: {
        subtotal,
        discount,
        discountAmount,
        deliveryPrice,
        taxRate,
        taxAmount,
        total,
      },
    })

    dispatch({
      type: "SET_DELIVERY",
      payload: delivery || null,
    })

    dispatch({
      type: "SET_RTO",
      payload: {
        enabled: rtoEnabled,
        downPayment: rtoDownPayment,
        monthlyPayment: rtoMonthlyPayment,
        term: rtoTerm,
        interestRate: rtoInterestRate,
        totalOfPayments: rtoTotalOfPayments,
      },
    })
  }, [
    discount,
    taxRate,
    selectedDelivery,
    deliveryDistance,
    rtoEnabled,
    rtoTerm,
    rtoInterestRate,
    subtotal,
    total,
    delivery,
  ])

  const handleNext = () => {
    dispatch({ type: "SET_STEP", payload: 6 })
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 4 })
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Pricing & Delivery</h2>
        <p className="text-gray-600">Review pricing and select delivery options</p>
      </div>

      {/* Pricing Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Pricing Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Base Price ({state.product?.name}):</span>
              <span className="font-semibold">${adjustedBasePrice.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Options & Upgrades:</span>
              <span className="font-semibold">${optionsPrice.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery:</span>
              <span className="font-semibold">${deliveryPrice.toLocaleString()}</span>
            </div>
            <hr />
            <div className="flex justify-between text-lg">
              <span>Subtotal:</span>
              <span className="font-semibold">${subtotal.toLocaleString()}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="discount">Discount (%)</Label>
              <Input
                id="discount"
                type="number"
                min="0"
                max="50"
                step="0.1"
                value={discount}
                onChange={(e) => setDiscount(Number.parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label htmlFor="tax-rate">Tax Rate (%)</Label>
              <Input
                id="tax-rate"
                type="number"
                min="0"
                max="15"
                step="0.1"
                value={taxRate}
                onChange={(e) => setTaxRate(Number.parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="space-y-2">
            {discount > 0 && (
              <div className="flex justify-between text-red-600">
                <span>Discount ({discount}%):</span>
                <span>-${discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Tax ({taxRate}%):</span>
              <span>${taxAmount.toLocaleString()}</span>
            </div>
            <hr />
            <div className="flex justify-between text-xl font-bold">
              <span>TOTAL:</span>
              <span className="text-green-600">${total.toLocaleString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delivery Options */}
      <Card>
        <CardHeader>
          <CardTitle>Delivery Options</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup value={selectedDelivery} onValueChange={setSelectedDelivery}>
            {deliveryOptions.map((option) => (
              <div key={option.id} className="flex items-center space-x-2">
                <RadioGroupItem value={option.id} id={option.id} />
                <Label htmlFor={option.id} className="flex-1 cursor-pointer">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-medium">{option.name}</span>
                      <p className="text-sm text-gray-500">{option.description}</p>
                    </div>
                    <span className="font-semibold">
                      {option.basePrice === 0 ? "Free" : `$${option.basePrice.toLocaleString()}`}
                      {option.pricePerMile && ` + $${option.pricePerMile}/mile`}
                    </span>
                  </div>
                </Label>
              </div>
            ))}
          </RadioGroup>

          {selectedDelivery !== "pickup" && (
            <div className="mt-4">
              <Label htmlFor="delivery-distance">Delivery Distance (miles)</Label>
              <Input
                id="delivery-distance"
                type="number"
                min="0"
                max="500"
                value={deliveryDistance}
                onChange={(e) => setDeliveryDistance(Number.parseInt(e.target.value) || 0)}
                placeholder="Enter distance from our facility"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rent-to-Own Options */}
      <Card>
        <CardHeader>
          <CardTitle>Rent-to-Own Option</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox id="rto-enabled" checked={rtoEnabled} onCheckedChange={setRtoEnabled} />
            <Label htmlFor="rto-enabled">Enable Rent-to-Own</Label>
          </div>

          {rtoEnabled && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="rto-term">Term (months)</Label>
                  <Input
                    id="rto-term"
                    type="number"
                    min="12"
                    max="60"
                    value={rtoTerm}
                    onChange={(e) => setRtoTerm(Number.parseInt(e.target.value) || 36)}
                  />
                </div>
                <div>
                  <Label htmlFor="rto-interest">Interest Rate (%)</Label>
                  <Input
                    id="rto-interest"
                    type="number"
                    min="0"
                    max="25"
                    step="0.1"
                    value={rtoInterestRate}
                    onChange={(e) => setRtoInterestRate(Number.parseFloat(e.target.value) || 12)}
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span>Down Payment (10%):</span>
                  <span className="font-semibold">${rtoDownPayment.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Monthly Payment:</span>
                  <span className="font-semibold">${rtoMonthlyPayment.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Total of Payments:</span>
                  <span>${rtoTotalOfPayments.toLocaleString()}</span>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={handleBack}>
          Back: Options & Upgrades
        </Button>
        <Button onClick={handleNext}>Generate Quote</Button>
      </div>
    </div>
  )
}
