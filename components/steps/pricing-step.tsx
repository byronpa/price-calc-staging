"use client"

import { useState } from "react"
import { useQuote } from "@/context/quote-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Calculator, Truck, Home, CreditCard } from "lucide-react"
import type { CheckedState } from "@radix-ui/react-checkbox"

export function PricingStep() {
  const { state, dispatch } = useQuote()
  const [isRentToOwn, setIsRentToOwn] = useState(false)
  const [downPayment, setDownPayment] = useState(0)
  const [deliveryDistance, setDeliveryDistance] = useState(0)

  // Calculate base price from selected product and options
  const calculateBasePrice = () => {
    if (!state.product) return 0

    const basePrice = state.product.basePrice || 0
    const optionsTotal = state.options?.reduce((sum, option) => sum + (option.price || 0), 0) || 0

    return basePrice + optionsTotal
  }

  // Calculate delivery price based on updated distance rules
  const calculateDeliveryPrice = () => {
    if (deliveryDistance <= 150) return 0 // Free delivery up to 150 miles
    return (deliveryDistance - 150) * 20 // $20 per mile over 150 miles
  }

  // Calculate subtotal
  const calculateSubtotal = () => {
    return calculateBasePrice()
  }

  // Calculate total
  const calculateTotal = () => {
    const subtotal = calculateSubtotal()
    const delivery = calculateDeliveryPrice()
    return subtotal + delivery - downPayment
  }

  // Calculate monthly payment for rent-to-own
  const calculateMonthlyPayment = () => {
    if (!isRentToOwn) return 0
    const total = calculateTotal()
    return Math.round((total * 1.2) / 60) // 60 months with 20% markup
  }

  const handleRentToOwnChange = (checked: CheckedState) => {
    setIsRentToOwn(checked === true)
  }

  const handleNext = () => {
    dispatch({
      type: "SET_PRICING",
      payload: {
        subtotal: calculateSubtotal(),
        deliveryPrice: calculateDeliveryPrice(),
        total: calculateTotal(),
        downPayment,
      },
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

  const canProceed = state.product && state.dimensions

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
                {state.product.name}
                {state.dimensions && (
                  <span className="text-wv-gray ml-2">
                    ({state.dimensions.width || 0}' × {state.dimensions.length || 0}')
                  </span>
                )}
              </span>
              <span className="stellar-subheading">${(state.product.basePrice || 0).toLocaleString()}</span>
            </div>
          )}

          {/* Selected Options */}
          {state.options && state.options.length > 0 && (
            <div className="space-y-2">
              <div className="stellar-subheading text-wv-navy">Options & Upgrades:</div>
              {state.options.map((option) => (
                <div key={option.id} className="flex justify-between items-center pl-4">
                  <span className="stellar-body text-sm">{option.name}</span>
                  <span className="stellar-body text-sm">${(option.price || 0).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}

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
              <span className="stellar-body">Delivery:</span>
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

          {/* Totals */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="stellar-body">Subtotal:</span>
              <span className="stellar-subheading">${calculateSubtotal().toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="stellar-body">Delivery:</span>
              <span className="stellar-subheading">${calculateDeliveryPrice().toLocaleString()}</span>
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
              max={calculateSubtotal() + calculateDeliveryPrice()}
            />
          </div>

          {/* Rent-to-Own Option */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox id="rent-to-own" checked={isRentToOwn} onCheckedChange={handleRentToOwnChange} />
              <Label htmlFor="rent-to-own" className="stellar-subheading">
                Rent-to-Own Option
              </Label>
            </div>

            {isRentToOwn && (
              <div className="bg-blue-50 p-4 rounded-lg space-y-2">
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
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={handleBack} className="stellar-button-outline bg-transparent">
          Back
        </Button>
        <Button onClick={handleNext} disabled={!canProceed} className="stellar-button-primary">
          Continue to Final Quote
        </Button>
      </div>
    </div>
  )
}
