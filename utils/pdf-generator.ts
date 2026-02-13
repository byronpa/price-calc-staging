import jsPDFImport from "jspdf"
import type { Quote, PricingDetails } from "@/types/quote"
import { REDUCTION_PCT } from "@/lib/pricing-constants"

const jsPDF = jsPDFImport as new (options?: unknown) => any
export function generateQuotePDF(quote: Quote) {
  const pricing = quote.pricing as PricingDetails
  const doc = new jsPDF()

  // Wolf Valley Brand Colors (from color palette)
  const brandColors = {
    primary: [42, 39, 105] as [number, number, number], // Navy/Purple #2A2869
    secondary: [212, 82, 79] as [number, number, number], // Red/Orange #D4524F
    dark: [35, 35, 35] as [number, number, number], // Dark Gray #232323
    lightGray: [198, 197, 196] as [number, number, number], // Light Gray #C6C5C4
    beige: [213, 198, 182] as [number, number, number], // Beige #D5C6B6
    white: [255, 255, 255] as [number, number, number], // White
    lightBackground: [248, 248, 248] as [number, number, number], // Very light gray for backgrounds
  }

  // Header with brand colors
  doc.setFillColor(...brandColors.primary)
  doc.rect(0, 0, 210, 35, "F")

  // Add logo (if available in production, for now we'll use text-based branding)
  try {
    doc.addImage("/wolf-valley-logo-horizontal.png", "PNG", 15, 8, 60, 20)
  } catch (error) {
    // Fallback to text-based logo
    doc.setTextColor(...brandColors.white)
    doc.setFontSize(28)
    doc.setFont("helvetica", "bold")
    doc.text("WOLF VALLEY", 20, 18)

    doc.setTextColor(...brandColors.secondary)
    doc.setFontSize(16)
    doc.setFont("helvetica", "bold")
    doc.text("BUILDINGS", 20, 28)
  }

  // Quote info in header
  doc.setTextColor(...brandColors.white)
  doc.setFontSize(12)
  doc.setFont("helvetica", "normal")
  doc.text("Custom Building Quote", 20, 32)

  // Quote details in top right
  doc.setFontSize(10)
  doc.text(`Quote #: ${quote.id}`, 150, 18)
  doc.text(`Date: ${quote.createdAt.toLocaleDateString()}`, 150, 24)

  let yPos = 50

  // Section headers styling function
  const addSectionHeader = (title: string, y: number) => {
    doc.setFillColor(...brandColors.lightBackground)
    doc.rect(15, y - 3, 180, 8, "F")

    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(...brandColors.primary)
    doc.text(title, 20, y + 2)
    return y + 12
  }

  // Customer Information Section
  yPos = addSectionHeader("CUSTOMER INFORMATION", yPos)

  doc.setFontSize(11)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...brandColors.dark)

  doc.text(`Name: ${quote.customer.firstName} ${quote.customer.lastName}`, 20, yPos)
  if (quote.customer.company) {
    yPos += 6
    doc.text(`Company: ${quote.customer.company}`, 20, yPos)
  }
  yPos += 6
  doc.text(`Phone: ${quote.customer.phone}`, 20, yPos)
  yPos += 6
  doc.text(`Email: ${quote.customer.email}`, 20, yPos)
  yPos += 6
  doc.text(`Address: ${quote.customer.address}`, 20, yPos)
  yPos += 6
  doc.text(`${quote.customer.city}, ${quote.customer.state} ${quote.customer.zip}`, 20, yPos)

  // Sales Representative Section
  yPos += 18
  yPos = addSectionHeader("SALES REPRESENTATIVE", yPos)

  doc.setFontSize(11)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...brandColors.dark)

  doc.text(`Name: ${quote.salesRep.name}`, 20, yPos)
  yPos += 6
  doc.text(`Phone: ${quote.salesRep.phone}`, 20, yPos)
  yPos += 6
  doc.text(`Email: ${quote.salesRep.email}`, 20, yPos)

  // Deal Information Section
  if (quote.dealFields && (quote.dealFields.hasLand || quote.dealFields.timeframe || quote.dealFields.leadSource || quote.dealFields.creditScore || quote.dealFields.postalCode)) {
    yPos += 18
    yPos = addSectionHeader("DEAL INFORMATION", yPos)

    doc.setFontSize(11)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(...brandColors.dark)

    // Helper function to format values for display
    const formatHasLand = (value: string) => {
      if (value === "yes") return "Yes"
      if (value === "no") return "No"
      return value
    }

    const formatTimeframe = (value: string) => {
      const mapping: { [key: string]: string } = {
        "0-3": "0-3 months",
        "4-6": "4-6 months",
        "7-12": "7-12 months",
        "13+": "13+ months",
      }
      return mapping[value] || value
    }

    const formatCreditScore = (value: string) => {
      // Keep the display format clean
      return value
    }

    if (quote.dealFields.hasLand) {
      doc.text(`Has Land: ${formatHasLand(quote.dealFields.hasLand)}`, 20, yPos)
      yPos += 6
    }
    if (quote.dealFields.timeframe) {
      doc.text(`Time Frame: ${formatTimeframe(quote.dealFields.timeframe)}`, 20, yPos)
      yPos += 6
    }
    if (quote.dealFields.leadSource) {
      doc.text(`Lead Source: ${quote.dealFields.leadSource}`, 20, yPos)
      yPos += 6
    }
    if (quote.dealFields.creditScore) {
      doc.text(`Credit Score: ${formatCreditScore(quote.dealFields.creditScore)}`, 20, yPos)
      yPos += 6
    }
    if (quote.dealFields.postalCode) {
      doc.text(`Postal Code: ${quote.dealFields.postalCode}`, 20, yPos)
      yPos += 6
    }
    if (quote.estimateCloseDate) {
      const closeDate = new Date(quote.estimateCloseDate)
      doc.text(`Estimated Close Date: ${closeDate.toLocaleDateString()}`, 20, yPos)
      yPos += 6
    }
  } else if (quote.estimateCloseDate) {
    // If only estimateCloseDate exists without other dealFields
    yPos += 18
    yPos = addSectionHeader("DEAL INFORMATION", yPos)
    doc.setFontSize(11)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(...brandColors.dark)
    const closeDate = new Date(quote.estimateCloseDate)
    doc.text(`Estimated Close Date: ${closeDate.toLocaleDateString()}`, 20, yPos)
    yPos += 6
  }

  // Product Details Section
  yPos += 18
  yPos = addSectionHeader("PRODUCT DETAILS", yPos)

  doc.setFontSize(13)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...brandColors.secondary)
  doc.text(quote.product.name, 20, yPos)

  yPos += 8
  doc.setFontSize(11)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...brandColors.dark)

  // Product description with proper text wrapping
  const maxWidth = 170
  const splitDescription = doc.splitTextToSize(quote.product.description, maxWidth)
  doc.text(splitDescription, 20, yPos)

  const descriptionLines = Array.isArray(splitDescription) ? splitDescription.length : 1
  yPos += descriptionLines * 6

  yPos += 4
  doc.text(
    `Dimensions: ${quote.dimensions.width}' × ${quote.dimensions.length}' × ${quote.dimensions.wallHeight}'`,
    20,
    yPos,
  )
  yPos += 6
  doc.text(`Square Footage: ${quote.product.squareFootage} sq ft`, 20, yPos)

  if (quote.product.bedrooms > 0) {
    yPos += 6
    doc.text(`Bedrooms: ${quote.product.bedrooms}`, 20, yPos)
  }

  if (quote.product.bathrooms > 0) {
    yPos += 6
    doc.text(`Bathrooms: ${quote.product.bathrooms}`, 20, yPos)
  }

  // Selected Options Section
  if (quote.options && quote.options.length > 0) {
    yPos += 18

    if (yPos > 260) {
      doc.addPage()
      yPos = 20
    }

    yPos = addSectionHeader("SELECTED OPTIONS", yPos)

    doc.setFontSize(11)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(...brandColors.dark)

    quote.options.forEach((option) => {
      if (yPos > 270) {
        doc.addPage()
        yPos = 20
      }

      const splitOptionName = doc.splitTextToSize(`• ${option.name}`, 130)
      doc.text(splitOptionName, 25, yPos)

      // Price in brand secondary color
      doc.setTextColor(...brandColors.secondary)
      doc.setFont("helvetica", "bold")
      doc.text(`$${option.price.toLocaleString()}`, 160, yPos)

      // Reset color and font
      doc.setTextColor(...brandColors.dark)
      doc.setFont("helvetica", "normal")

      const optionLines = Array.isArray(splitOptionName) ? splitOptionName.length : 1
      yPos += optionLines * 6
    })
  }

  // Pricing Section
  const pricingSectionHeight = 120
  if (yPos + pricingSectionHeight > 270) {
    doc.addPage()
    yPos = 20
  } else {
    yPos += 18
  }

  yPos = addSectionHeader("PRICING BREAKDOWN", yPos)

  // Pricing table with brand colors
  const tableStartY = yPos
  doc.setFillColor(...brandColors.lightBackground)
  doc.rect(15, tableStartY - 2, 180, 8, "F")

  doc.setFontSize(11)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...brandColors.primary)
  doc.text("Item", 20, tableStartY + 3)
  doc.text("Amount", 165, tableStartY + 3)

  yPos = tableStartY + 12
  doc.setFontSize(11)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...brandColors.dark)

  // Calculate base price with dimensions
  const baseSqFt = quote.product.baseDimensions.width * quote.product.baseDimensions.length
  const currentSqFt = quote.dimensions.width * quote.dimensions.length
  const sizeMultiplier = baseSqFt > 0 ? currentSqFt / baseSqFt : 1
  const basePrice = Math.round(quote.product.basePrice * sizeMultiplier)

  // Base price
  doc.text("Base Building Price:", 20, yPos)
  doc.setTextColor(...brandColors.secondary)
  doc.text(`$${basePrice.toLocaleString()}`, 165, yPos)
  doc.setTextColor(...brandColors.dark)

  // Custom size fee (10%)
  if (quote.customSize) {
    yPos += 7
    const customSizeFee = Math.round(basePrice * 0.1)
    doc.text("Custom Size Fee (10%):", 20, yPos)
    doc.setTextColor(...brandColors.secondary)
    doc.text(`$${customSizeFee.toLocaleString()}`, 165, yPos)
    doc.setTextColor(...brandColors.dark)
  }

  // Options
  if (quote.options && quote.options.length > 0) {
    yPos += 7
    const optionsTotal = quote.options.reduce((sum, opt) => sum + opt.price, 0)
    doc.text("Options & Upgrades:", 20, yPos)
    doc.setTextColor(...brandColors.secondary)
    doc.text(`$${optionsTotal.toLocaleString()}`, 165, yPos)
    doc.setTextColor(...brandColors.dark)
  }

  // Deletion Discounts
  if (quote.pricing.deletions) {
    const subtotalBeforeFees = basePrice * (quote.customSize ? 1.1 : 1) + (quote.options?.reduce((sum, opt) => sum + opt.price, 0) || 0)
    
    if (quote.pricing.deletions.finish) {
      yPos += 7
      const deletionAmount = Math.round((subtotalBeforeFees * REDUCTION_PCT.finishPackage) / 100)
      doc.setTextColor(34, 139, 34) // Green color for discounts
      doc.text("Delete Finish Package:", 20, yPos)
      doc.text(`-$${deletionAmount.toLocaleString()}`, 165, yPos)
      doc.setTextColor(...brandColors.dark)
    }
    
    if (quote.pricing.deletions.insulation) {
      yPos += 7
      const deletionAmount = Math.round((subtotalBeforeFees * REDUCTION_PCT.insulation) / 100)
      doc.setTextColor(34, 139, 34)
      doc.text("Delete Insulation:", 20, yPos)
      doc.text(`-$${deletionAmount.toLocaleString()}`, 165, yPos)
      doc.setTextColor(...brandColors.dark)
    }
    
    if (quote.pricing.deletions.electrical) {
      yPos += 7
      const deletionAmount = Math.round((subtotalBeforeFees * REDUCTION_PCT.electrical) / 100)
      doc.setTextColor(34, 139, 34)
      doc.text("Delete Electrical:", 20, yPos)
      doc.text(`-$${deletionAmount.toLocaleString()}`, 165, yPos)
      doc.setTextColor(...brandColors.dark)
    }
    
    if (quote.pricing.deletions.interior) {
      yPos += 7
      const deletionAmount = Math.round((subtotalBeforeFees * REDUCTION_PCT.interiorFraming) / 100)
      doc.setTextColor(34, 139, 34)
      doc.text("Delete Interior Framing:", 20, yPos)
      doc.text(`-$${deletionAmount.toLocaleString()}`, 165, yPos)
      doc.setTextColor(...brandColors.dark)
    }
  }

  // Sales rep discount (on base only) – show so breakdown matches app
  if (pricing.discount > 0 && pricing.discountAmount > 0) {
    yPos += 7
    doc.setTextColor(34, 139, 34)
    doc.text(`Discount (${pricing.discount}% on base):`, 20, yPos)
    doc.text(`-$${pricing.discountAmount.toLocaleString()}`, 165, yPos)
    doc.setTextColor(...brandColors.dark)
  }

  // Subtotal
  yPos += 7
  doc.setFont("helvetica", "bold")
  doc.text("Subtotal:", 20, yPos)
  doc.setTextColor(...brandColors.secondary)
  doc.text(`$${quote.pricing.subtotal.toLocaleString()}`, 165, yPos)
  doc.setTextColor(...brandColors.dark)
  doc.setFont("helvetica", "normal")

  // Certified Build Fee
  if (quote.pricing.certifiedBuildFee && quote.pricing.certifiedBuildFee > 0) {
    yPos += 7
    doc.text(`Certified Build (${quote.pricing.certifiedBuildPercent}%):`, 20, yPos)
    doc.setTextColor(...brandColors.secondary)
    doc.text(`$${quote.pricing.certifiedBuildFee.toLocaleString()}`, 165, yPos)
    doc.setTextColor(...brandColors.dark)
  }

  // Rush Build Fee
  if (quote.pricing.rushBuildFee && quote.pricing.rushBuildFee > 0) {
    yPos += 7
    doc.text(`Rush Build (${quote.pricing.rushBuildPercent}%):`, 20, yPos)
    doc.setTextColor(...brandColors.secondary)
    doc.text(`$${quote.pricing.rushBuildFee.toLocaleString()}`, 165, yPos)
    doc.setTextColor(...brandColors.dark)
  }

  // Delivery
  if (quote.pricing.deliveryPrice > 0) {
    yPos += 7
    doc.text("Delivery (Non-Taxable):", 20, yPos)
    doc.setTextColor(...brandColors.secondary)
    doc.text(`$${quote.pricing.deliveryPrice.toLocaleString()}`, 165, yPos)
    doc.setTextColor(...brandColors.dark)
  }

  // Onsite Fee
  if ((quote.pricing.onsiteFee || 0) > 0) {
    yPos += 7
    doc.text(`Onsite Fee (${quote.pricing.onsiteFeePercent}% - Non-Taxable):`, 20, yPos)
    doc.setTextColor(...brandColors.secondary)
    doc.text(`$${(quote.pricing.onsiteFee || 0).toLocaleString()}`, 165, yPos)
    doc.setTextColor(...brandColors.dark)
  }

  // Tax
  if (quote.pricing.taxAmount > 0) {
    yPos += 7
    doc.text(`Tax (${(quote.pricing.taxRate).toFixed(2)}% on taxable items):`, 20, yPos)
    doc.setTextColor(...brandColors.secondary)
    doc.text(`$${quote.pricing.taxAmount.toLocaleString()}`, 165, yPos)
    doc.setTextColor(...brandColors.dark)
  }

  // Down payment (deduction)
  if ((pricing.downPayment || 0) > 0) {
    yPos += 7
    doc.setTextColor(34, 139, 34)
    doc.text("Down Payment:", 20, yPos)
    doc.text(`-$${(pricing.downPayment || 0).toLocaleString()}`, 165, yPos)
    doc.setTextColor(...brandColors.dark)
  }

  // Total with brand styling
  yPos += 12
  doc.setFillColor(...brandColors.primary)
  doc.rect(15, yPos - 4, 180, 12, "F")

  doc.setTextColor(...brandColors.white)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(14)
  doc.text("TOTAL:", 20, yPos + 3)
  doc.text(`$${quote.pricing.total.toLocaleString()}`, 165, yPos + 3)

  // Wolf Valley Financing Section
  const financingSectionHeight = 90
  if (yPos + financingSectionHeight > 270) {
    doc.addPage()
    yPos = 20
  } else {
    yPos += 20
  }

  yPos = addSectionHeader("WOLF VALLEY BUILDINGS FINANCING", yPos)

  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...brandColors.secondary)
  doc.text("20% Promotional Discount Applied!", 20, yPos)

  const discountedPrice = quote.pricing.total * 0.8
  const savings = quote.pricing.total - discountedPrice

  yPos += 8
  doc.setFontSize(11)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...brandColors.dark)
  doc.text(`You save $${savings.toLocaleString()} with our current promotion.`, 20, yPos)
  yPos += 6
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...brandColors.secondary)
  doc.text(`Discounted price: $${discountedPrice.toLocaleString()}`, 20, yPos)

  yPos += 10
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...brandColors.dark)
  const financingText = "No credit check required. Flexible payment plan with 90 Days Same as Cash."
  const splitFinancingText = doc.splitTextToSize(financingText, maxWidth)
  doc.text(splitFinancingText, 20, yPos)

  const financingTextLines = Array.isArray(splitFinancingText) ? splitFinancingText.length : 1
  yPos += financingTextLines * 6 + 6

  // Financing options with brand styling
  const financing24Mo = Math.round(discountedPrice / 17)
  const financing36Mo = Math.round(discountedPrice / 21.6)
  const financing48Mo = Math.round(discountedPrice / 24)
  const financing60Mo = Math.round(discountedPrice / 26.99)

  doc.setFont("helvetica", "bold")
  doc.setTextColor(...brandColors.primary)
  doc.text(`24 Months: $${financing24Mo.toLocaleString()}/month + tax`, 20, yPos)
  yPos += 6
  doc.text(`36 Months: $${financing36Mo.toLocaleString()}/month + tax`, 20, yPos)
  yPos += 6
  doc.text(`48 Months: $${financing48Mo.toLocaleString()}/month + tax`, 20, yPos)
  yPos += 6
  doc.text(`60 Months: $${financing60Mo.toLocaleString()}/month + tax`, 20, yPos)

  // Additional Notes Section
  if (quote.notes) {
    const splitNotes = doc.splitTextToSize(quote.notes, maxWidth)
    const notesLines = Array.isArray(splitNotes) ? splitNotes.length : 1
    const notesHeight = 25 + notesLines * 6

    if (yPos + notesHeight > 270) {
      doc.addPage()
      yPos = 20
    } else {
      yPos += 18
    }

    yPos = addSectionHeader("ADDITIONAL NOTES", yPos)

    doc.setFontSize(11)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(...brandColors.dark)
    doc.text(splitNotes, 20, yPos)
  }

  // Footer with brand styling
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)

    // Footer background
    doc.setFillColor(...brandColors.lightBackground)
    doc.rect(0, 280, 210, 17, "F")

    doc.setTextColor(...brandColors.primary)
    doc.setFontSize(9)
    doc.setFont("helvetica", "bold")
    doc.text("Wolf Valley Buildings - Custom Building Solutions", 20, 287)

    doc.setTextColor(...brandColors.dark)
    doc.setFont("helvetica", "normal")
    doc.text(`Page ${i} of ${pageCount}`, 170, 287)
    doc.text(`Quote valid for a week from ${quote.createdAt.toLocaleDateString()}`, 20, 292)
  }

  // Save with branded filename
  doc.save(`Wolf-Valley-Quote-${quote.id}.pdf`)
}
