import jsPDF from "jspdf"
import type { Quote } from "@/types/quote"

// Wolf Valley brand colors
const COLORS = {
  primary: "#2A2B69", // Navy/Purple
  secondary: "#D4524F", // Red/Orange
  accent: "#C6C5C4", // Light Gray
  dark: "#232323", // Dark Gray/Black
  light: "#FFFFFF", // White
  background: "#F8F9FA", // Light background
}

export function generateQuotePDF(quote: Quote) {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.width
  const pageHeight = doc.internal.pageSize.height
  let yPosition = 20

  // Helper function to add branded header
  const addHeader = () => {
    // Background header bar
    doc.setFillColor(COLORS.primary)
    doc.rect(0, 0, pageWidth, 35, "F")

    // Company name
    doc.setTextColor(COLORS.light)
    doc.setFontSize(24)
    doc.setFont("helvetica", "bold")
    doc.text("WOLF VALLEY", 20, 20)

    doc.setFontSize(14)
    doc.setFont("helvetica", "normal")
    doc.text("BUILDINGS", 20, 28)

    // Quote title
    doc.setFontSize(18)
    doc.setFont("helvetica", "bold")
    doc.text("QUOTE", pageWidth - 60, 22)

    return 45 // Return next Y position
  }

  // Helper function to add section header
  const addSectionHeader = (title: string, y: number) => {
    doc.setFillColor(COLORS.secondary)
    doc.rect(20, y - 5, pageWidth - 40, 12, "F")

    doc.setTextColor(COLORS.light)
    doc.setFontSize(12)
    doc.setFont("helvetica", "bold")
    doc.text(title, 25, y + 2)

    return y + 20
  }

  // Helper function to add branded footer
  const addFooter = (pageNum: number) => {
    const footerY = pageHeight - 20

    doc.setFillColor(COLORS.accent)
    doc.rect(0, footerY - 5, pageWidth, 25, "F")

    doc.setTextColor(COLORS.dark)
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    doc.text("Wolf Valley Buildings - Professional Quote", 20, footerY)
    doc.text(`Page ${pageNum}`, pageWidth - 30, footerY)
    doc.text(new Date().toLocaleDateString(), pageWidth / 2 - 20, footerY)
  }

  // Start with header
  yPosition = addHeader()

  // Quote Information Section
  yPosition = addSectionHeader("QUOTE INFORMATION", yPosition)

  doc.setTextColor(COLORS.dark)
  doc.setFontSize(11)
  doc.setFont("helvetica", "normal")

  const quoteInfo = [
    ["Quote ID:", quote.id],
    ["Date:", quote.createdAt.toLocaleDateString()],
    ["Sales Rep:", quote.salesRep.name],
    ["Rep Email:", quote.salesRep.email],
    ["Rep Phone:", quote.salesRep.phone],
  ]

  quoteInfo.forEach(([label, value]) => {
    doc.setFont("helvetica", "bold")
    doc.text(label, 25, yPosition)
    doc.setFont("helvetica", "normal")
    doc.text(value, 80, yPosition)
    yPosition += 8
  })

  yPosition += 10

  // Customer Information Section
  yPosition = addSectionHeader("CUSTOMER INFORMATION", yPosition)

  const customerInfo = [
    ["Name:", `${quote.customer.firstName} ${quote.customer.lastName}`],
    ["Company:", quote.customer.company || "N/A"],
    ["Email:", quote.customer.email],
    ["Phone:", quote.customer.phone],
    ["Address:", quote.customer.address],
    ["City, State ZIP:", `${quote.customer.city}, ${quote.customer.state} ${quote.customer.zip}`],
  ]

  customerInfo.forEach(([label, value]) => {
    doc.setFont("helvetica", "bold")
    doc.text(label, 25, yPosition)
    doc.setFont("helvetica", "normal")
    doc.text(value, 80, yPosition)
    yPosition += 8
  })

  yPosition += 10

  // Product Information Section
  yPosition = addSectionHeader("PRODUCT DETAILS", yPosition)

  const productInfo = [
    ["Product:", quote.product.name],
    ["Type:", quote.product.productType.replace("-", " ").toUpperCase()],
    ["Description:", quote.product.description],
    ["Dimensions:", `${quote.dimensions.width}' × ${quote.dimensions.length}' × ${quote.dimensions.wallHeight}'`],
    ["Square Footage:", `${quote.product.squareFootage} sq ft`],
    ["Bedrooms:", quote.product.bedrooms.toString()],
    ["Bathrooms:", quote.product.bathrooms.toString()],
    ["Base Price:", `$${quote.product.basePrice.toLocaleString()}`],
  ]

  productInfo.forEach(([label, value]) => {
    doc.setFont("helvetica", "bold")
    doc.text(label, 25, yPosition)
    doc.setFont("helvetica", "normal")
    doc.text(value, 80, yPosition)
    yPosition += 8
  })

  // Check if we need a new page
  if (yPosition > pageHeight - 80) {
    addFooter(1)
    doc.addPage()
    yPosition = addHeader()
  }

  yPosition += 10

  // Options and Upgrades Section
  if (quote.options && quote.options.length > 0) {
    yPosition = addSectionHeader("OPTIONS & UPGRADES", yPosition)

    // Table headers
    doc.setFillColor(COLORS.background)
    doc.rect(20, yPosition - 5, pageWidth - 40, 12, "F")

    doc.setTextColor(COLORS.primary)
    doc.setFontSize(10)
    doc.setFont("helvetica", "bold")
    doc.text("Description", 25, yPosition + 2)
    doc.text("Qty", pageWidth - 100, yPosition + 2)
    doc.text("Unit Price", pageWidth - 80, yPosition + 2)
    doc.text("Total", pageWidth - 40, yPosition + 2)

    yPosition += 15

    quote.options.forEach((option) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 40) {
        addFooter(1)
        doc.addPage()
        yPosition = addHeader()
      }

      doc.setTextColor(COLORS.dark)
      doc.setFontSize(9)
      doc.setFont("helvetica", "normal")

      const quantity = option.quantity || 1
      const unitPrice = (option.price || 0) / quantity

      doc.text(option.name, 25, yPosition)
      doc.text(quantity.toString(), pageWidth - 100, yPosition)
      doc.text(`$${unitPrice.toLocaleString()}`, pageWidth - 80, yPosition)
      doc.text(`$${(option.price || 0).toLocaleString()}`, pageWidth - 40, yPosition)

      yPosition += 10
    })

    yPosition += 10
  }

  // Pricing Summary Section
  yPosition = addSectionHeader("PRICING SUMMARY", yPosition)

  // Calculate totals
  const basePrice = quote.product.basePrice
  const optionsTotal = quote.options?.reduce((sum, option) => sum + (option.price || 0), 0) || 0
  const subtotal = basePrice + optionsTotal
  const taxAmount = quote.pricing.taxAmount
  const deliveryPrice = quote.pricing.deliveryPrice
  const total = quote.pricing.total

  // Pricing table with branded styling
  const pricingItems = [
    ["Base Building Price:", `$${basePrice.toLocaleString()}`],
    ["Options & Upgrades:", `$${optionsTotal.toLocaleString()}`],
    ["Subtotal:", `$${subtotal.toLocaleString()}`],
    ["Tax (" + (quote.pricing.taxRate * 100).toFixed(1) + "%):", `$${taxAmount.toLocaleString()}`],
    ["Delivery:", `$${deliveryPrice.toLocaleString()}`],
  ]

  pricingItems.forEach(([label, value]) => {
    doc.setFont("helvetica", "normal")
    doc.setTextColor(COLORS.dark)
    doc.text(label, 25, yPosition)
    doc.text(value, pageWidth - 60, yPosition)
    yPosition += 10
  })

  // Total line with emphasis
  doc.setFillColor(COLORS.primary)
  doc.rect(20, yPosition - 5, pageWidth - 40, 15, "F")

  doc.setTextColor(COLORS.light)
  doc.setFontSize(14)
  doc.setFont("helvetica", "bold")
  doc.text("TOTAL:", 25, yPosition + 5)
  doc.text(`$${total.toLocaleString()}`, pageWidth - 60, yPosition + 5)

  yPosition += 25

  // RTO Information (if applicable)
  if (quote.rto && quote.rto.enabled) {
    yPosition = addSectionHeader("RENT-TO-OWN DETAILS", yPosition)

    const rtoInfo = [
      ["Down Payment:", `$${quote.rto.downPayment.toLocaleString()}`],
      ["Monthly Payment:", `$${quote.rto.monthlyPayment.toLocaleString()}`],
      ["Term:", `${quote.rto.term} months`],
      ["Interest Rate:", `${(quote.rto.interestRate * 100).toFixed(1)}%`],
      ["Total of Payments:", `$${quote.rto.totalOfPayments.toLocaleString()}`],
    ]

    rtoInfo.forEach(([label, value]) => {
      doc.setFont("helvetica", "bold")
      doc.setTextColor(COLORS.dark)
      doc.text(label, 25, yPosition)
      doc.setFont("helvetica", "normal")
      doc.setTextColor(COLORS.secondary)
      doc.text(value, 120, yPosition)
      yPosition += 8
    })

    yPosition += 10
  }

  // Notes Section (if applicable)
  if (quote.notes) {
    yPosition = addSectionHeader("ADDITIONAL NOTES", yPosition)

    doc.setTextColor(COLORS.dark)
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")

    const splitNotes = doc.splitTextToSize(quote.notes, pageWidth - 50)
    doc.text(splitNotes, 25, yPosition)
    yPosition += splitNotes.length * 6 + 10
  }

  // Terms and Conditions
  yPosition += 10
  yPosition = addSectionHeader("TERMS & CONDITIONS", yPosition)

  doc.setTextColor(COLORS.dark)
  doc.setFontSize(9)
  doc.setFont("helvetica", "normal")

  const terms = [
    "• This quote is valid for 30 days from the date issued.",
    "• Prices are subject to change based on material costs and availability.",
    "• A 50% deposit is required to begin production.",
    "• Delivery and setup fees may apply based on location.",
    "• All work performed according to local building codes and regulations.",
    "• Customer is responsible for obtaining necessary permits.",
    "• Wolf Valley Buildings reserves the right to modify specifications as needed.",
  ]

  terms.forEach((term) => {
    if (yPosition > pageHeight - 30) {
      addFooter(1)
      doc.addPage()
      yPosition = addHeader()
    }
    doc.text(term, 25, yPosition)
    yPosition += 8
  })

  // Add footer to final page
  addFooter(1)

  // Save the PDF
  const fileName = `Wolf_Valley_Quote_${quote.id}_${quote.customer.lastName}.pdf`
  doc.save(fileName)
}
