"use client"

import { useState } from "react"
import { useQuote } from "@/context/quote-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { FileText, Download, Mail, Calendar, CheckCircle, Send, Loader2, AlertTriangle } from "lucide-react"

export function FinalQuoteStep() {
  const { state, dispatch } = useQuote()
  const [notes, setNotes] = useState(state.notes || "")
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [isSubmittingToHubSpot, setIsSubmittingToHubSpot] = useState(false)
  const [hubSpotSubmitted, setHubSpotSubmitted] = useState(false)
  const [hubSpotResult, setHubSpotResult] = useState<any>(null)

  const handleNotesChange = (value: string) => {
    setNotes(value)
    dispatch({ type: "SET_NOTES", payload: value })
  }

  const handleSubmitToHubSpot = async () => {
    setIsSubmittingToHubSpot(true)

    try {
      const response = await fetch("/api/submit-to-hubspot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer: state.customer,
          salesRep: state.salesRep,
          selectedProductType: state.selectedProductType,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        setHubSpotSubmitted(true)
        setHubSpotResult(result)

        let message = `Successfully submitted to HubSpot! Contact ID: ${result.hubspotContactId}`
        if (result.ownerAssigned) {
          message += `\nOwner assigned: ${result.ownerEmail}`
        } else {
          message += `\nWarning: No owner found for sales rep email: ${result.ownerEmail}`
        }

        alert(message)
      } else {
        console.error("HubSpot submission error:", result)
        alert(`Failed to submit to HubSpot: ${result.error}`)
      }
    } catch (error) {
      console.error("Error submitting to HubSpot:", error)
      alert("Error submitting to HubSpot. Please try again.")
    } finally {
      setIsSubmittingToHubSpot(false)
    }
  }

  const handleGeneratePDF = async () => {
    setIsGeneratingPDF(true)

    try {
      // Import the PDF generator dynamically
      const { generateQuotePDF } = await import("@/utils/pdf-generator")

      // Create quote object from state
      const quote = {
        id: `WV-${Date.now()}`,
        createdAt: new Date(),
        customer: {
          firstName: state.customer.firstName || "",
          lastName: state.customer.lastName || "",
          company: state.customer.company,
          address: state.customer.address || "",
          city: state.customer.city || "",
          state: state.customer.state || "",
          zip: state.customer.zip || "",
          phone: state.customer.phone || "",
          email: state.customer.email || "",
        },
        salesRep: {
          name: state.salesRep.name || "",
          phone: state.salesRep.phone || "",
          email: state.salesRep.email || "",
        },
        product: {
          ...state.product!,
          squareFootage:
            (state.dimensions?.width || state.product!.baseDimensions.width) *
            (state.dimensions?.length || state.product!.baseDimensions.length),
        },
        dimensions: {
          width: state.dimensions?.width || state.product!.baseDimensions.width,
          length: state.dimensions?.length || state.product!.baseDimensions.length,
          wallHeight: state.dimensions?.wallHeight || state.product!.baseDimensions.height,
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
          downPayment: (state.pricing as any)?.downPayment || 0,
        },
        rto: {
          enabled: state.rto?.enabled || false,
          downPayment: state.rto?.downPayment || 0,
          monthlyPayment: state.rto?.monthlyPayment || 0,
          term: state.rto?.term || 0,
          interestRate: state.rto?.interestRate || 0,
          totalOfPayments: state.rto?.totalOfPayments || 0,
        },
        notes: state.notes,
      }

      generateQuotePDF(quote)
    } catch (error) {
      console.error("Error generating PDF:", error)
      alert("Error generating PDF. Please try again.")
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const handleEmailQuote = () => {
    // For email functionality, you would need:
    // 1. Email service integration (like SendGrid, AWS SES, or Nodemailer)
    // 2. API endpoint to handle email sending
    // 3. Email template for the quote
    // 4. Customer's email address (already have this)

    const emailData = {
      to: state.customer.email,
      subject: `Quote from Wolf Valley Buildings - ${state.product?.name}`,
      customerName: `${state.customer.firstName} ${state.customer.lastName}`,
      quoteTotal: state.pricing?.total || 0,
      salesRep: state.salesRep.name,
      // Would also include PDF attachment
    }

    // Example of what the API call would look like:
    // await fetch('/api/send-quote-email', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(emailData)
    // })

    alert(
      `Email would be sent to: ${state.customer.email}

To implement email functionality, you need:
1. Email service (SendGrid/AWS SES)
2. API endpoint (/api/send-quote-email)
3. Email template
4. PDF attachment generation`,
    )
  }

  const handleStartNewQuote = () => {
    dispatch({ type: "RESET_QUOTE" })
    dispatch({ type: "SET_STEP", payload: 0 })
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: state.currentStep - 1 })
  }

  // Calculate quote expiration date (1 week from now)
  const getExpirationDate = () => {
    const date = new Date()
    date.setDate(date.getDate() + 7) // 1 week from now
    return date.toLocaleDateString()
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2">
          <CheckCircle className="w-6 h-6 text-green-600" />
          <h2 className="stellar-heading text-2xl text-wv-navy">Final Quote</h2>
        </div>
        <p className="stellar-body text-wv-gray">Review your complete quote and generate documentation</p>
      </div>

      {/* Quote Validity Alert */}
      <Alert>
        <Calendar className="h-4 w-4" />
        <AlertDescription>
          <strong>Quote Valid Until:</strong> {getExpirationDate()} (1 week from today)
        </AlertDescription>
      </Alert>

      {/* HubSpot Submission Status */}
      {hubSpotSubmitted && hubSpotResult && (
        <Alert
          className={hubSpotResult.ownerAssigned ? "border-green-200 bg-green-50" : "border-yellow-200 bg-yellow-50"}
        >
          {hubSpotResult.ownerAssigned ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          )}
          <AlertDescription className={hubSpotResult.ownerAssigned ? "text-green-800" : "text-yellow-800"}>
            <strong>Contact Created!</strong> HubSpot Contact ID: {hubSpotResult.hubspotContactId}
            <br />
            {hubSpotResult.ownerAssigned ? (
              <>Owner assigned to: {hubSpotResult.ownerEmail}</>
            ) : (
              <>Warning: No owner found for sales rep email: {hubSpotResult.ownerEmail}</>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Customer Information */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="stellar-body">
                <strong>Customer:</strong> {state.customer.firstName} {state.customer.lastName}
              </p>
              {state.customer.company && (
                <p className="stellar-body">
                  <strong>Company:</strong> {state.customer.company}
                </p>
              )}
              <p className="stellar-body">
                <strong>Address:</strong> {state.customer.address}
              </p>
              <p className="stellar-body">
                {state.customer.city}, {state.customer.state} {state.customer.zip}
              </p>
            </div>
            <div>
              <p className="stellar-body">
                <strong>Phone:</strong> {state.customer.phone}
              </p>
              <p className="stellar-body">
                <strong>Email:</strong> {state.customer.email}
              </p>
              <p className="stellar-body">
                <strong>Sales Rep:</strong> {state.salesRep.name}
              </p>
              <p className="stellar-body">
                <strong>Rep Phone:</strong> {state.salesRep.phone}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Product Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Product Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {state.product && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="stellar-subheading">Model:</span>
                <span className="stellar-body">{state.product.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="stellar-subheading">Dimensions:</span>
                <span className="stellar-body">
                  {state.dimensions?.width || state.product.baseDimensions.width}' ×{" "}
                  {state.dimensions?.length || state.product.baseDimensions.length}' ×{" "}
                  {state.dimensions?.wallHeight || state.product.baseDimensions.height}'
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="stellar-subheading">Square Footage:</span>
                <span className="stellar-body">
                  {(
                    (state.dimensions?.width || state.product.baseDimensions.width) *
                    (state.dimensions?.length || state.product.baseDimensions.length)
                  ).toLocaleString()}{" "}
                  sq ft
                </span>
              </div>
              {state.product.bedrooms > 0 && (
                <div className="flex justify-between items-center">
                  <span className="stellar-subheading">Bedrooms/Bathrooms:</span>
                  <span className="stellar-body">
                    {state.product.bedrooms} Bed / {state.product.bathrooms} Bath
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Selected Options */}
          {state.options && state.options.length > 0 && (
            <div className="space-y-3">
              <Separator />
              <div className="stellar-subheading text-wv-navy">Selected Options & Upgrades:</div>
              <div className="space-y-2">
                {state.options.map((option) => (
                  <div key={option.id} className="flex justify-between items-center">
                    <span className="stellar-body text-sm">{option.name}</span>
                    <span className="stellar-body text-sm font-semibold">{formatCurrency(option.price || 0)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pricing Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Pricing Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="stellar-body">Base Price:</span>
            <span className="stellar-body">{formatCurrency(state.product?.basePrice || 0)}</span>
          </div>
          {state.options && state.options.length > 0 && (
            <div className="flex justify-between">
              <span className="stellar-body">Options Total:</span>
              <span className="stellar-body">
                {formatCurrency(state.options.reduce((sum, option) => sum + (option.price || 0), 0))}
              </span>
            </div>
          )}
          {(state.pricing?.discountAmount || 0) > 0 && (
            <div className="flex justify-between text-green-600">
              <span className="stellar-body">Discount ({state.pricing?.discount}%):</span>
              <span className="stellar-body">-{formatCurrency(state.pricing?.discountAmount || 0)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="stellar-body">Subtotal:</span>
            <span className="stellar-body">{formatCurrency(state.pricing?.subtotal || 0)}</span>
          </div>
          <div className="flex justify-between">
            <span className="stellar-body">Delivery:</span>
            <span className="stellar-body">{formatCurrency(state.pricing?.deliveryPrice || 0)}</span>
          </div>
          {(state.pricing?.onsiteFee || 0) > 0 && (
            <div className="flex justify-between">
              <span>Onsite Fee ({state.pricing?.onsiteFeePercent}% - Non-Taxable):</span>
              <span className="stellar-body">{formatCurrency(state.pricing?.onsiteFee || 0)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="stellar-body">
              Tax ({state.pricing?.taxRate}% on taxable items - {state.customer.state || "TX"}):
            </span>
            <span className="stellar-body">{formatCurrency(state.pricing?.taxAmount || 0)}</span>
          </div>
          {(state.pricing?.downPayment || 0) > 0 && (
            <div className="flex justify-between text-green-600">
              <span className="stellar-body">Down Payment:</span>
              <span className="stellar-body">-{formatCurrency(state.pricing?.downPayment || 0)}</span>
            </div>
          )}
          <Separator />
          <div className="flex justify-between text-xl">
            <span className="stellar-subheading text-wv-navy">Total:</span>
            <span className="stellar-subheading text-wv-red">{formatCurrency(state.pricing?.total || 0)}</span>
          </div>

          {/* Payment Information */}
          {state.rto?.enabled && (
            <div className="mt-4 p-4 bg-purple-50 rounded-lg">
              <div className="stellar-subheading text-wv-navy mb-2">Rent-to-Own Terms:</div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Monthly Payment:</span>
                  <span className="font-semibold">{formatCurrency(state.rto.monthlyPayment || 0)}/month</span>
                </div>
                <div className="flex justify-between">
                  <span>Term:</span>
                  <span>{state.rto.term} months</span>
                </div>
                <div className="flex justify-between">
                  <span>Total of Payments:</span>
                  <span>{formatCurrency(state.rto.totalOfPayments || 0)}</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Additional Notes */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="notes">Special Instructions or Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => handleNotesChange(e.target.value)}
              placeholder="Enter any special instructions, delivery notes, or additional requirements..."
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Button
          onClick={handleSubmitToHubSpot}
          disabled={isSubmittingToHubSpot || hubSpotSubmitted}
          className="stellar-button-primary"
        >
          {isSubmittingToHubSpot ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Submitting...
            </>
          ) : hubSpotSubmitted ? (
            <>
              <CheckCircle className="w-4 h-4 mr-2" />
              Submitted
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              Submit to CRM
            </>
          )}
        </Button>
        <Button onClick={handleGeneratePDF} disabled={isGeneratingPDF} className="stellar-button-primary">
          <Download className="w-4 h-4 mr-2" />
          {isGeneratingPDF ? "Generating..." : "Download PDF"}
        </Button>
        <Button onClick={handleEmailQuote} variant="outline" className="stellar-button-outline bg-transparent">
          <Mail className="w-4 h-4 mr-2" />
          Email Quote
        </Button>
        <Button onClick={handleStartNewQuote} variant="outline" className="stellar-button-outline bg-transparent">
          <FileText className="w-4 h-4 mr-2" />
          New Quote
        </Button>
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={handleBack} className="stellar-button-outline bg-transparent">
          Back
        </Button>
        <Badge variant="secondary" className="bg-green-100 text-green-800 px-4 py-2">
          <CheckCircle className="w-4 h-4 mr-2" />
          Quote Complete
        </Badge>
      </div>
    </div>
  )
}
