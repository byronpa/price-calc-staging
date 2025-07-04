"use client"

import { useState } from "react"
import { useQuote } from "@/context/quote-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { generateQuotePDF } from "@/utils/pdf-generator"
import { FileText, Download, Phone, Home, DollarSign, Calendar, User, Building } from "lucide-react"

export function FinalQuoteStep() {
  const { state, dispatch } = useQuote()
  const { toast } = useToast()
  const [notes, setNotes] = useState("")
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)

  // Calculate WVB financing options
  const discountedPrice = (state.pricing?.subtotal || 0) * 0.8 // 20% discount
  const savings = (state.pricing?.subtotal || 0) - discountedPrice

  const financing24Mo = Math.round(discountedPrice / 17)
  const financing36Mo = Math.round(discountedPrice / 21.6)
  const financing48Mo = Math.round(discountedPrice / 24)
  const financing60Mo = Math.round(discountedPrice / 26.99)

  const handleGeneratePDF = async () => {
    if (!state.product || !state.customer || !state.salesRep || !state.pricing) {
      toast({
        title: "Error",
        description: "Missing required quote information",
        variant: "destructive",
      })
      return
    }

    setIsGeneratingPDF(true)

    try {
      const quote = {
        id: `WV-${Date.now().toString().slice(-6)}`,
        customer: {
          firstName: state.customer.firstName || "",
          lastName: state.customer.lastName || "",
          company: state.customer.company,
          phone: state.customer.phone || "",
          email: state.customer.email || "",
          address: state.customer.address || "",
          city: state.customer.city || "",
          state: state.customer.state || "",
          zip: state.customer.zip || "",
        },
        salesRep: {
          name: state.salesRep.name || "",
          phone: state.salesRep.phone || "",
          email: state.salesRep.email || "",
        },
        product: state.product,
        dimensions: {
          width: state.dimensions?.width ?? state.product.baseDimensions.width,
          length: state.dimensions?.length ?? state.product.baseDimensions.length,
          wallHeight: state.dimensions?.wallHeight ?? state.product.baseDimensions.height,
        },
        options: state.options || [],
        delivery: state.delivery,
        pricing: {
          subtotal: state.pricing?.subtotal || 0,
          discount: state.pricing?.discount || 0,
          discountAmount: state.pricing?.discountAmount || 0,
          deliveryPrice: state.pricing?.deliveryPrice || 0,
          taxRate: state.pricing?.taxRate || 0,
          taxAmount: state.pricing?.taxAmount || 0,
          total: state.pricing?.total || 0,
          downPayment: state.pricing?.downPayment || 0, // Add missing downPayment
        },
        rto: {
          enabled: state.rto?.enabled ?? false,
          downPayment: state.rto?.downPayment ?? 0,
          monthlyPayment: state.rto?.monthlyPayment ?? 0,
          term: state.rto?.term ?? 0,
          interestRate: state.rto?.interestRate ?? 0,
          totalOfPayments: state.rto?.totalOfPayments ?? 0,
        },
        notes,
        createdAt: new Date(),
      }

      generateQuotePDF(quote)

      toast({
        title: "Success",
        description: "Quote PDF generated successfully",
      })
    } catch (error) {
      console.error("PDF generation error:", error)
      toast({
        title: "Error",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const handleBack = () => {
    dispatch({
      type: "SET_STEP",
      payload: state.currentStep - 1,
    })
  }

  const handleStartNew = () => {
    dispatch({ type: "RESET_QUOTE" })
  }

  if (!state.product || !state.customer || !state.salesRep) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Missing quote information. Please complete all previous steps.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2">
          <FileText className="w-6 h-6 text-wv-red" />
          <h2 className="stellar-heading text-2xl text-wv-navy">Final Quote Review</h2>
        </div>
        <p className="stellar-body text-wv-gray">Review your complete quote and generate PDF</p>
      </div>

      {/* Quote Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Building className="w-5 h-5" />
            <span>Quote Summary</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Customer & Sales Rep Info */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="stellar-subheading text-wv-navy flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>Customer Information</span>
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-wv-gray">Name:</span>
                  <span>
                    {state.customer.firstName} {state.customer.lastName}
                  </span>
                </div>
                {state.customer.company && (
                  <div className="flex justify-between">
                    <span className="text-wv-gray">Company:</span>
                    <span>{state.customer.company}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-wv-gray">Phone:</span>
                  <span>{state.customer.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-wv-gray">Email:</span>
                  <span>{state.customer.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-wv-gray">Address:</span>
                  <span className="text-right">
                    {state.customer.address}
                    <br />
                    {state.customer.city}, {state.customer.state} {state.customer.zip}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="stellar-subheading text-wv-navy flex items-center space-x-2">
                <Phone className="w-4 h-4" />
                <span>Sales Representative</span>
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-wv-gray">Name:</span>
                  <span>{state.salesRep.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-wv-gray">Phone:</span>
                  <span>{state.salesRep.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-wv-gray">Email:</span>
                  <span>{state.salesRep.email}</span>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Product Details */}
          <div className="space-y-4">
            <h4 className="stellar-subheading text-wv-navy flex items-center space-x-2">
              <Home className="w-4 h-4" />
              <span>Selected Product</span>
            </h4>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h5 className="stellar-subheading text-lg">{state.product.name}</h5>
                  <p className="text-sm text-wv-gray">{state.product.description}</p>
                </div>
                <Badge variant="secondary" className="bg-wv-red text-white">
                  {state.product.productType.replace("-", " ").toUpperCase()}
                </Badge>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="bg-white p-3 rounded">
                  <div className="stellar-subheading text-wv-red">
                    {state.dimensions?.width || state.product.baseDimensions.width}' ×{" "}
                    {state.dimensions?.length || state.product.baseDimensions.length}'
                  </div>
                  <div className="text-xs text-wv-gray">Dimensions</div>
                </div>
                <div className="bg-white p-3 rounded">
                  <div className="stellar-subheading text-wv-red">{state.product.squareFootage}</div>
                  <div className="text-xs text-wv-gray">Square Feet</div>
                </div>
                {state.product.bedrooms > 0 && (
                  <div className="bg-white p-3 rounded">
                    <div className="stellar-subheading text-wv-red">{state.product.bedrooms}</div>
                    <div className="text-xs text-wv-gray">Bedrooms</div>
                  </div>
                )}
                {state.product.bathrooms > 0 && (
                  <div className="bg-white p-3 rounded">
                    <div className="stellar-subheading text-wv-red">{state.product.bathrooms}</div>
                    <div className="text-xs text-wv-gray">Bathrooms</div>
                  </div>
                )}
              </div>

              {state.product.features.length > 0 && (
                <div className="mt-3">
                  <div className="text-sm font-medium text-wv-navy mb-2">Features:</div>
                  <div className="flex flex-wrap gap-2">
                    {state.product.features.map((feature, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Selected Options */}
          {state.options && state.options.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h4 className="stellar-subheading text-wv-navy">Selected Options & Upgrades</h4>
                <div className="space-y-2">
                  {state.options.map((option, index) => (
                    <div key={`${option.id}-${index}`} className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded">
                      <div>
                        <span className="stellar-body">{option.name}</span>
                        {option.description && <p className="text-sm text-wv-gray">{option.description}</p>}
                      </div>
                      <span className="stellar-subheading">+${option.price.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <Separator />

          {/* Pricing Breakdown */}
          <div className="space-y-4">
            <h4 className="stellar-subheading text-wv-navy flex items-center space-x-2">
              <DollarSign className="w-4 h-4" />
              <span>Pricing Breakdown</span>
            </h4>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Base Price:</span>
                <span>${state.product.basePrice.toLocaleString()}</span>
              </div>

              {state.options && state.options.length > 0 && (
                <div className="flex justify-between">
                  <span>Options & Upgrades:</span>
                  <span>+${state.options.reduce((sum, opt) => sum + opt.price, 0).toLocaleString()}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Delivery:</span>
                <span>
                  {state.pricing?.deliveryPrice ? `$${state.pricing.deliveryPrice.toLocaleString()}` : "FREE"}
                </span>
              </div>

              <Separator />

              <div className="flex justify-between text-lg font-semibold">
                <span>Total:</span>
                <span className="text-wv-red">${(state.pricing?.total || 0).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* WVB Financing Options */}
      <Card className="border-yellow-200 bg-yellow-50">
        <CardHeader>
          <CardTitle className="text-yellow-800">Wolf Valley Buildings Financing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-yellow-100 p-4 rounded-lg border border-yellow-200">
            <div className="flex items-center space-x-2 mb-2">
              <Badge className="bg-green-600">20% OFF</Badge>
              <span className="font-semibold text-yellow-800">Promotional Discount Applied!</span>
            </div>
            <p className="text-sm text-yellow-700">
              You save <strong>${savings.toLocaleString()}</strong> with our current promotion. Discounted price:{" "}
              <strong>${discountedPrice.toLocaleString()}</strong>
            </p>
          </div>

          <div className="text-sm text-yellow-700 mb-4">
            <strong>No credit check required.</strong> Flexible payment plan with 90 Days Same as Cash. Early payoff
            discount available at any time.
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg border text-center">
              <div className="font-bold text-lg text-yellow-800">24 Months</div>
              <div className="text-xl font-semibold">${financing24Mo.toLocaleString()}</div>
              <div className="text-sm text-gray-600">per month + tax</div>
            </div>
            <div className="bg-white p-4 rounded-lg border text-center">
              <div className="font-bold text-lg text-yellow-800">36 Months</div>
              <div className="text-xl font-semibold">${financing36Mo.toLocaleString()}</div>
              <div className="text-sm text-gray-600">per month + tax</div>
            </div>
            <div className="bg-white p-4 rounded-lg border text-center">
              <div className="font-bold text-lg text-yellow-800">48 Months</div>
              <div className="text-xl font-semibold">${financing48Mo.toLocaleString()}</div>
              <div className="text-sm text-gray-600">per month + tax</div>
            </div>
            <div className="bg-white p-4 rounded-lg border text-center">
              <div className="font-bold text-lg text-yellow-800">60 Months</div>
              <div className="text-xl font-semibold">${financing60Mo.toLocaleString()}</div>
              <div className="text-sm text-gray-600">per month + tax</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes Section */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="notes">Special requests or additional information:</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter any special requests, site conditions, or additional information..."
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 pt-6">
        <Button variant="outline" onClick={handleBack} className="stellar-button-outline bg-transparent">
          Back to Pricing
        </Button>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={handleGeneratePDF}
            disabled={isGeneratingPDF}
            className="stellar-button-primary flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>{isGeneratingPDF ? "Generating..." : "Download PDF Quote"}</span>
          </Button>

          <Button onClick={handleStartNew} variant="outline" className="stellar-button-outline bg-transparent">
            Start New Quote
          </Button>
        </div>
      </div>

      {/* Quote Validity Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <Calendar className="w-4 h-4 text-blue-600" />
          <span className="font-semibold text-blue-800">Quote Valid for 30 Days</span>
        </div>
        <p className="text-sm text-blue-700">
          This quote expires on {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}. Contact your
          sales representative to finalize your order.
        </p>
      </div>
    </div>
  )
}
