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
import { FileText, Download, Mail, CalendarIcon, CheckCircle, Send, Loader2, AlertTriangle } from "lucide-react"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { optionsForQuoteDisplay } from "@/types/quote"

export function FinalQuoteStep() {
  const { state, dispatch } = useQuote()
  const [notes, setNotes] = useState(state.notes || "")
  const [estimateCloseDate, setEstimateCloseDate] = useState<Date | undefined>(
    state.estimateCloseDate ? new Date(state.estimateCloseDate) : undefined,
  )
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [isSubmittingToHubSpot, setIsSubmittingToHubSpot] = useState(false)
  const [hubSpotSubmitted, setHubSpotSubmitted] = useState(false)
  const [hubSpotResult, setHubSpotResult] = useState<any>(null)
  const [isSendingEmail, setIsSendingEmail] = useState(false)

  const handleNotesChange = (value: string) => {
    setNotes(value)
    dispatch({ type: "SET_NOTES", payload: value })
  }

  const handleEstimateCloseDateChange = (date: Date | undefined) => {
    setEstimateCloseDate(date)
    dispatch({
      type: "SET_ESTIMATE_CLOSE_DATE",
      payload: date ? date.toISOString() : "",
    })
  }

  const handleDealFieldChange = (field: keyof typeof state.dealFields, value: string) => {
    dispatch({
      type: "SET_DEAL_FIELDS",
      payload: { [field]: value },
    })
  }

  const handleSubmitToHubSpot = async () => {
    // Validate required fields
    const missingFields: string[] = []
    
    if (!estimateCloseDate) {
      missingFields.push("Estimate Close Date")
    }
    if (!state.dealFields.hasLand || state.dealFields.hasLand === "") {
      missingFields.push("Does the person have land")
    }
    if (!state.dealFields.timeframe || state.dealFields.timeframe === "") {
      missingFields.push("Time frame")
    }
    if (!state.dealFields.leadSource || state.dealFields.leadSource === "") {
      missingFields.push("Lead Source")
    }
    if (!state.dealFields.creditScore || state.dealFields.creditScore === "") {
      missingFields.push("Credit Score")
    }
    if (!state.dealFields.postalCode || state.dealFields.postalCode.trim() === "") {
      missingFields.push("Postal Code")
    }

    if (missingFields.length > 0) {
      alert(`❌ Error: The following required fields must be filled before submitting to HubSpot:\n\n${missingFields.map(f => `• ${f}`).join("\n")}`)
      return
    }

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
          product: state.product,
          dimensions: state.dimensions,
          pricing: state.pricing,
          estimateCloseDate: estimateCloseDate.toISOString(),
          dealFields: state.dealFields,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        setHubSpotSubmitted(true)
        setHubSpotResult(result)

        let message = `✅ HubSpot Submission Successful!\n\n`

        if (result.contactCreated) {
          message += `👤 New Contact Created: ${result.hubspotContactId}\n`
        } else {
          message += `👤 Used Existing Contact: ${result.hubspotContactId}\n`
        }

        message += `💼 Deal Created: ${result.hubspotDealId}\n`
        message += `📋 Deal Name: ${result.dealName}\n`
        message += `💰 Deal Amount: $${result.dealAmount?.toLocaleString()}\n`

        if (result.pipelineSet) {
          message += `🔄 Pipeline: ${result.pipelineId} ✅\n`
        } else {
          message += `🔄 Pipeline: Default (${result.pipelineId})\n`
        }

        if (result.ownerAssigned) {
          message += `👤 Owner: ${result.ownerEmail} (ID: ${result.ownerId}) ✅\n`
        } else {
          message += `⚠️ Warning: No owner found for sales rep email: ${result.ownerEmail}\n`
        }

        if (result.associationSuccess) {
          message += `🔗 Deal successfully associated with contact ✅\n`
        } else {
          message += `⚠️ Deal created but association may have failed\n`
        }

        if (result.verificationData) {
          message += `\n📊 Verification:\n`
          message += `• Deal Name: ${result.verificationData.dealname || "Not set"}\n`
          message += `• Amount: $${result.verificationData.amount || "Not set"}\n`
          message += `• Pipeline: ${result.verificationData.pipeline || "Not set"}\n`
          message += `• Owner ID: ${result.verificationData.hubspot_owner_id || "Not set"}\n`
        }

        alert(message)
      } else {
        console.error("HubSpot submission error:", result)
        alert(
          `❌ Failed to submit to HubSpot\n\nError: ${result.error}\n\nDetails: ${result.details || "No additional details"}`,
        )
      }
    } catch (error) {
      console.error("Error submitting to HubSpot:", error)
      alert("❌ Error submitting to HubSpot\n\nPlease check your connection and try again.")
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
        customSize: state.customSize || false,
        certifiedBuild: state.certifiedBuild || false,
        rushBuild: state.rushBuild || false,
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
          onsiteFee: state.pricing?.onsiteFee,
          onsiteFeePercent: state.pricing?.onsiteFeePercent,
          certifiedBuildFee: state.pricing?.certifiedBuildFee,
          certifiedBuildPercent: state.pricing?.certifiedBuildPercent,
          rushBuildFee: state.pricing?.rushBuildFee,
          rushBuildPercent: state.pricing?.rushBuildPercent,
          deletions: state.pricing?.deletions,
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
        estimateCloseDate: estimateCloseDate ? estimateCloseDate.toISOString() : undefined,
        dealFields: state.dealFields || undefined,
      }

      generateQuotePDF(quote)
    } catch (error) {
      console.error("Error generating PDF:", error)
      alert("Error generating PDF. Please try again.")
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const handleEmailQuote = async () => {
    if (!state.customer.email) {
      alert("❌ Error: Customer email is not available.")
      return
    }

    setIsSendingEmail(true)

    try {
      const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(amount)
      }

      // Create simple email content with just total and contact info
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #2A2869; color: white; padding: 20px; text-align: center;">
            <h1 style="margin: 0;">Wolf Valley Buildings</h1>
            <p style="margin: 5px 0 0 0;">Custom Building Solutions</p>
          </div>
          
          <div style="padding: 30px 20px;">
            <h2 style="color: #2A2869;">Hello ${state.customer.firstName},</h2>
            
            <p>Thank you for your interest in Wolf Valley Buildings. We're excited to provide you with a quote for your custom building project.</p>
            
            <div style="background-color: #f8f8f8; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="color: #2A2869; margin-top: 0;">Quote Summary</h3>
              <p><strong>Product:</strong> ${state.product?.name}</p>
              <p><strong>Dimensions:</strong> ${state.dimensions?.width || state.product?.baseDimensions.width}' × ${state.dimensions?.length || state.product?.baseDimensions.length}' × ${state.dimensions?.wallHeight || state.product?.baseDimensions.height}'</p>
              <div style="border-top: 2px solid #2A2869; padding-top: 15px; margin-top: 15px;">
                <p style="font-size: 18px; font-weight: bold; color: #D4524F; margin: 0;">
                  <strong>Total Price: ${formatCurrency(state.pricing?.total || 0)}</strong>
                </p>
              </div>
            </div>
            
            <p>This quote is valid for one week from today. If you have any questions or would like to move forward with your project, please don't hesitate to contact me.</p>
            
            <div style="background-color: #2A2869; color: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <h4 style="margin-top: 0; color: white;">Your Sales Representative</h4>
              <p style="margin: 5px 0;"><strong>${state.salesRep.name}</strong></p>
              <p style="margin: 5px 0;">📞 ${state.salesRep.phone}</p>
              <p style="margin: 5px 0;">✉️ ${state.salesRep.email}</p>
            </div>
            
            <p>We look forward to helping you build your dream structure!</p>
            
            <p style="margin-top: 30px;">
              Best regards,<br>
              <strong>The Wolf Valley Buildings Team</strong>
            </p>
          </div>
          
          <div style="background-color: #f8f8f8; padding: 15px; text-align: center; font-size: 12px; color: #666;">
            <p>Wolf Valley Buildings | Custom Building Solutions</p>
            <p>This quote is valid for 7 days from the date of issue.</p>
          </div>
        </div>
      `

      const response = await fetch("/api/send-quote-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: state.customer.email,
          subject: `Your Wolf Valley Buildings Quote - ${state.product?.name}`,
          html: emailHtml,
        }),
      })

      if (!response.ok) {
        const { error } = await response.json()
        throw new Error(error || "Failed to send email.")
      }

      // Success popup alert
      alert(
        `✅ Email Sent Successfully!\n\nQuote has been sent to: ${state.customer.email}\n\nThe customer will receive:\n• Product: ${state.product?.name}\n• Total: ${formatCurrency(state.pricing?.total || 0)}\n• Sales Rep Contact: ${state.salesRep.name}`,
      )
    } catch (error: any) {
      console.error("Error emailing quote:", error)

      // Error popup alert
      alert(
        `❌ Email Failed to Send\n\nError: ${error.message}\n\nPlease check:\n• SendGrid API key is valid\n• From email is verified in SendGrid\n• Customer email: ${state.customer.email}\n\nTry again or contact support.`,
      )
    } finally {
      setIsSendingEmail(false)
    }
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
        <CalendarIcon className="h-4 w-4" />
        <AlertDescription>
          <strong>Quote Valid Until:</strong> {getExpirationDate()} (1 week from today)
        </AlertDescription>
      </Alert>

      {/* HubSpot Submission Status */}
      {hubSpotSubmitted && hubSpotResult && (
        <Alert
          className={
            hubSpotResult.ownerAssigned && hubSpotResult.pipelineSet
              ? "border-green-200 bg-green-50"
              : "border-yellow-200 bg-yellow-50"
          }
        >
          {hubSpotResult.ownerAssigned && hubSpotResult.pipelineSet ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          )}
          <AlertDescription
            className={hubSpotResult.ownerAssigned && hubSpotResult.pipelineSet ? "text-green-800" : "text-yellow-800"}
          >
            <strong>HubSpot Submission Complete!</strong>
            <br />
            {hubSpotResult.contactCreated ? "New Contact Created" : "Used Existing Contact"}:{" "}
            {hubSpotResult.hubspotContactId}
            <br />
            Deal Created: {hubSpotResult.hubspotDealId} - {hubSpotResult.dealName}
            <br />
            Amount: ${hubSpotResult.dealAmount?.toLocaleString()}
            {hubSpotResult.pipelineSet ? (
              <span className="text-green-600"> | Pipeline: {hubSpotResult.pipelineId} ✅</span>
            ) : (
              <span className="text-yellow-600"> | Pipeline: Default ⚠️</span>
            )}
            <br />
            {hubSpotResult.ownerAssigned ? (
              <span className="text-green-600">Owner assigned to: {hubSpotResult.ownerEmail} ✅</span>
            ) : (
              <span className="text-yellow-600">
                Warning: No owner found for sales rep email: {hubSpotResult.ownerEmail} ⚠️
              </span>
            )}
            {hubSpotResult.verificationData && (
              <>
                <br />
                <small>
                  Verified: Pipeline={hubSpotResult.verificationData.pipeline || "Not set"}, Owner=
                  {hubSpotResult.verificationData.hubspot_owner_id || "Not set"}
                </small>
              </>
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
                <span className="stellar-body">
                  {(() => {
                    const baseName = state.product.name
                    const deletions = (state.pricing as any)?.deletions || {}
                    const finishOnly = deletions.finish === true && !deletions.insulation && !deletions.electrical && !deletions.interior
                    const anyOther = deletions.insulation || deletions.electrical || deletions.interior
                    if (finishOnly) return `${baseName} Partial`
                    if (anyOther) return `${baseName} Shell`
                    return baseName
                  })()}
                </span>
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
              {state.product.bedrooms > 0 && !((state.pricing as any)?.deletions || {}).interior && (
                <div className="flex justify-between items-center">
                  <span className="stellar-subheading">Bedrooms/Bathrooms:</span>
                  <span className="stellar-body">
                    {state.product.bedrooms} Bed / {state.product.bathrooms} Bath
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Selected Options (exclude color-only options from display) */}
          {state.options && optionsForQuoteDisplay(state.options).length > 0 && (
            <div className="space-y-3">
              <Separator />
              <div className="stellar-subheading text-wv-navy">Selected Options & Upgrades:</div>
              <div className="space-y-2">
                {optionsForQuoteDisplay(state.options).map((option) => (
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
          {/* Deletion Discounts */}
          {state.pricing?.deletions?.finish && (
            <div className="flex justify-between text-green-600">
              <span className="stellar-body">Delete Finish Package:</span>
              <span className="stellar-body">
                -{formatCurrency((() => {
                  const basePrice = state.product?.basePrice || 0
                  const optionsTotal = state.options?.reduce((sum, opt) => sum + (opt.price || 0), 0) || 0
                  return Math.round((basePrice + optionsTotal) * 0.15)
                })())}
              </span>
            </div>
          )}
          {state.pricing?.deletions?.insulation && (
            <div className="flex justify-between text-green-600">
              <span className="stellar-body">Delete Insulation:</span>
              <span className="stellar-body">
                -{formatCurrency((() => {
                  const basePrice = state.product?.basePrice || 0
                  const optionsTotal = state.options?.reduce((sum, opt) => sum + (opt.price || 0), 0) || 0
                  return Math.round((basePrice + optionsTotal) * 0.03)
                })())}
              </span>
            </div>
          )}
          {state.pricing?.deletions?.electrical && (
            <div className="flex justify-between text-green-600">
              <span className="stellar-body">Delete Electrical:</span>
              <span className="stellar-body">
                -{formatCurrency((() => {
                  const basePrice = state.product?.basePrice || 0
                  const optionsTotal = state.options?.reduce((sum, opt) => sum + (opt.price || 0), 0) || 0
                  return Math.round((basePrice + optionsTotal) * 0.04)
                })())}
              </span>
            </div>
          )}
          {state.pricing?.deletions?.interior && (
            <div className="flex justify-between text-green-600">
              <span className="stellar-body">Delete Interior Framing:</span>
              <span className="stellar-body">
                -{formatCurrency((() => {
                  const basePrice = state.product?.basePrice || 0
                  const optionsTotal = state.options?.reduce((sum, opt) => sum + (opt.price || 0), 0) || 0
                  return Math.round((basePrice + optionsTotal) * 0.05)
                })())}
              </span>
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
          <CardTitle>Deal Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Required Deal Fields */}
          <div className="space-y-4">
            <div className="text-sm font-semibold text-wv-navy">Required Deal Information</div>
            
            {/* Has Land */}
            <div className="space-y-2">
              <Label htmlFor="hasLand" className="text-sm font-medium">
                Does the person have land? <span className="text-red-500">*</span>
              </Label>
              <Select
                value={state.dealFields.hasLand || ""}
                onValueChange={(value) => handleDealFieldChange("hasLand", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select yes or no" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Timeframe */}
            <div className="space-y-2">
              <Label htmlFor="timeframe" className="text-sm font-medium">
                What is the time frame on the deal? <span className="text-red-500">*</span>
              </Label>
              <Select
                value={state.dealFields.timeframe || ""}
                onValueChange={(value) => handleDealFieldChange("timeframe", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select time frame" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0-3">0-3 months</SelectItem>
                  <SelectItem value="4-6">4-6 months</SelectItem>
                  <SelectItem value="7-12">7-12 months</SelectItem>
                  <SelectItem value="13+">13+ months</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Lead Source */}
            <div className="space-y-2">
              <Label htmlFor="leadSource" className="text-sm font-medium">
                Lead Source <span className="text-red-500">*</span>
              </Label>
              <Select
                value={state.dealFields.leadSource || ""}
                onValueChange={(value) => handleDealFieldChange("leadSource", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select lead source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Expo">Expo</SelectItem>
                  <SelectItem value="Call">Call</SelectItem>
                  <SelectItem value="Google">Google</SelectItem>
                  <SelectItem value="Facebook">Facebook</SelectItem>
                  <SelectItem value="Craigslist">Craigslist</SelectItem>
                  <SelectItem value="Website">Website</SelectItem>
                  <SelectItem value="Chat">Chat</SelectItem>
                  <SelectItem value="Walk-in">Walk-in</SelectItem>
                  <SelectItem value="Referral">Referral</SelectItem>
                  <SelectItem value="Repeat">Repeat</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                  <SelectItem value="Rep Outbound">Rep Outbound</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Credit Score */}
            <div className="space-y-2">
              <Label htmlFor="creditScore" className="text-sm font-medium">
                Credit Score <span className="text-red-500">*</span>
              </Label>
              <Select
                value={state.dealFields.creditScore || ""}
                onValueChange={(value) => handleDealFieldChange("creditScore", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select credit score range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Bad 300-579">Bad 300-579</SelectItem>
                  <SelectItem value="Fair 580-669">Fair 580-669</SelectItem>
                  <SelectItem value="Good 670-739">Good 670-739</SelectItem>
                  <SelectItem value="Very Good 740-799">Very Good 740-799</SelectItem>
                  <SelectItem value="Excellent 800-850">Excellent 800-850</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Postal Code */}
            <div className="space-y-2">
              <Label htmlFor="postalCode" className="text-sm font-medium">
                Postal Code <span className="text-red-500">*</span>
              </Label>
              <Input
                id="postalCode"
                value={state.dealFields.postalCode || ""}
                onChange={(e) => handleDealFieldChange("postalCode", e.target.value)}
                placeholder="Enter postal code"
                maxLength={10}
              />
            </div>
          </div>

          <Separator />

          {/* Estimate Close Date - Required Field */}
          <div className="space-y-2">
            <Label htmlFor="estimate-close-date" className="text-sm font-medium">
              Estimate Close Date <span className="text-red-500">*</span>
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={`w-full justify-start text-left font-normal ${
                    !estimateCloseDate ? "text-muted-foreground" : ""
                  }`}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {estimateCloseDate ? format(estimateCloseDate, "PPP") : "Select estimated close date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={estimateCloseDate}
                  onSelect={handleEstimateCloseDateChange}
                  disabled={(date) => date < new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <p className="text-xs text-muted-foreground">
              Required for pipeline forecasting and deal tracking in HubSpot
            </p>
          </div>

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
          disabled={
            isSubmittingToHubSpot ||
            hubSpotSubmitted ||
            !estimateCloseDate ||
            !state.dealFields.hasLand ||
            state.dealFields.hasLand === "" ||
            !state.dealFields.timeframe ||
            state.dealFields.timeframe === "" ||
            !state.dealFields.leadSource ||
            state.dealFields.leadSource === "" ||
            !state.dealFields.creditScore ||
            state.dealFields.creditScore === "" ||
            !state.dealFields.postalCode ||
            state.dealFields.postalCode.trim() === ""
          }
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
        <Button
          onClick={handleEmailQuote}
          disabled={isSendingEmail}
          variant="outline"
          className="stellar-button-outline bg-transparent"
        >
          {isSendingEmail ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Mail className="w-4 h-4 mr-2" />}
          {isSendingEmail ? "Sending..." : "Email Quote"}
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
