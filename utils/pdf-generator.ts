export interface QuoteData {
  customer: {
    firstName: string
    lastName: string
    company?: string
    phone: string
    email: string
    address: string
    city: string
    state: string
    zip: string
  }
  salesRep: {
    name: string
    phone: string
    email: string
  }
  product?: {
    name: string
    basePrice: number
    bedrooms: number
    bathrooms: number
  }
  selectedProductType?: string
  dimensions?: {
    width: number
    length: number
    wallHeight: number
  }
  options: Array<{
    id: string
    name: string
    price: number
  }>
  delivery?: {
    name: string
    distance: number
  }
  pricing?: {
    subtotal: number
    deliveryPrice: number
    taxRate: number
    taxAmount: number
    discount?: number
    discountAmount?: number
    total: number
  }
  rto?: {
    enabled: boolean
    downPayment?: number
    monthlyPayment?: number
    term?: number
    interestRate?: number
    totalOfPayments?: number
  }
  notes?: string
}

export async function generateQuotePDF(quoteData: QuoteData): Promise<void> {
  try {
    // Create PDF content as HTML string
    const htmlContent = generatePDFHTML(quoteData)

    // Create a new window for printing
    const printWindow = window.open("", "_blank")
    if (!printWindow) {
      throw new Error("Unable to open print window. Please check popup blocker settings.")
    }

    // Write HTML content to the new window
    printWindow.document.write(htmlContent)
    printWindow.document.close()

    // Wait for content to load, then trigger print dialog
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print()
        // Close the window after printing (user can cancel)
        printWindow.onafterprint = () => printWindow.close()
      }, 250)
    }
  } catch (error) {
    console.error("Error generating PDF:", error)
    throw error
  }
}

function generatePDFHTML(data: QuoteData): string {
  const currentDate = new Date().toLocaleDateString()
  const quoteNumber = `WV-${Date.now().toString().slice(-6)}`

  const getProductTypeLabel = () => {
    switch (data.selectedProductType) {
      case "tiny-homes":
        return "Finished Tiny Home"
      case "cabin-shells":
        return "Cabin Shell"
      case "animal-shelters":
        return "Animal Shelter"
      case "sheds":
        return "Shed"
      default:
        return "Building"
    }
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Wolf Valley Buildings - Quote #${quoteNumber}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 0;
          padding: 20px;
          color: #333;
          line-height: 1.4;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 3px solid #2563eb;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .logo-section h1 {
          color: #2563eb;
          margin: 0;
          font-size: 28px;
        }
        .logo-section p {
          margin: 5px 0 0 0;
          color: #666;
        }
        .quote-info {
          text-align: right;
        }
        .quote-info h2 {
          margin: 0;
          color: #2563eb;
          font-size: 24px;
        }
        .section {
          margin-bottom: 25px;
          page-break-inside: avoid;
        }
        .section h3 {
          background: #f8fafc;
          padding: 10px 15px;
          margin: 0 0 15px 0;
          border-left: 4px solid #2563eb;
          font-size: 16px;
        }
        .two-column {
          display: flex;
          gap: 30px;
        }
        .column {
          flex: 1;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #e5e7eb;
        }
        .info-row:last-child {
          border-bottom: none;
        }
        .label {
          font-weight: 600;
          color: #374151;
        }
        .value {
          color: #111827;
        }
        .pricing-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 15px;
        }
        .pricing-table th,
        .pricing-table td {
          padding: 12px;
          text-align: left;
          border-bottom: 1px solid #e5e7eb;
        }
        .pricing-table th {
          background: #f8fafc;
          font-weight: 600;
        }
        .pricing-table .price {
          text-align: right;
          font-weight: 600;
        }
        .total-row {
          background: #f0f9ff;
          font-weight: bold;
          font-size: 18px;
        }
        .total-row td {
          border-top: 2px solid #2563eb;
          padding: 15px 12px;
        }
        .notes {
          background: #fffbeb;
          border: 1px solid #fbbf24;
          border-radius: 6px;
          padding: 15px;
          margin-top: 20px;
        }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          text-align: center;
          color: #666;
          font-size: 12px;
        }
        @media print {
          body { margin: 0; }
          .header { page-break-after: avoid; }
          .section { page-break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo-section">
          <h1>WOLF VALLEY BUILDINGS</h1>
          <p>Custom Tiny Homes & Cabins</p>
          <p>📞 (682) 233-3085 | 📧 Connect@Wolfvalleybuildings.com</p>
        </div>
        <div class="quote-info">
          <h2>QUOTE #${quoteNumber}</h2>
          <p><strong>Date:</strong> ${currentDate}</p>
          <p><strong>Valid for:</strong> 30 days</p>
        </div>
      </div>

      <div class="two-column">
        <div class="column">
          <div class="section">
            <h3>Customer Information</h3>
            <div class="info-row">
              <span class="label">Name:</span>
              <span class="value">${data.customer.firstName} ${data.customer.lastName}</span>
            </div>
            ${
              data.customer.company
                ? `
            <div class="info-row">
              <span class="label">Company:</span>
              <span class="value">${data.customer.company}</span>
            </div>
            `
                : ""
            }
            <div class="info-row">
              <span class="label">Phone:</span>
              <span class="value">${data.customer.phone}</span>
            </div>
            <div class="info-row">
              <span class="label">Email:</span>
              <span class="value">${data.customer.email}</span>
            </div>
            <div class="info-row">
              <span class="label">Address:</span>
              <span class="value">${data.customer.address}<br>${data.customer.city}, ${data.customer.state} ${data.customer.zip}</span>
            </div>
          </div>
        </div>

        <div class="column">
          <div class="section">
            <h3>Sales Representative</h3>
            <div class="info-row">
              <span class="label">Name:</span>
              <span class="value">${data.salesRep.name}</span>
            </div>
            <div class="info-row">
              <span class="label">Phone:</span>
              <span class="value">${data.salesRep.phone}</span>
            </div>
            <div class="info-row">
              <span class="label">Email:</span>
              <span class="value">${data.salesRep.email}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="section">
        <h3>Building Specifications</h3>
        <div class="info-row">
          <span class="label">Model:</span>
          <span class="value">${data.product?.name || "Custom Build"}</span>
        </div>
        <div class="info-row">
          <span class="label">Type:</span>
          <span class="value">${getProductTypeLabel()}</span>
        </div>
        <div class="info-row">
          <span class="label">Dimensions:</span>
          <span class="value">${data.dimensions?.width || 0}' × ${data.dimensions?.length || 0}' × ${data.dimensions?.wallHeight || 0}'</span>
        </div>
        <div class="info-row">
          <span class="label">Square Footage:</span>
          <span class="value">${data.dimensions ? (data.dimensions.width || 0) * (data.dimensions.length || 0) : 0} sq ft</span>
        </div>
        ${
          data.product && data.product.bedrooms > 0
            ? `
        <div class="info-row">
          <span class="label">Bed/Bath:</span>
          <span class="value">${data.product.bedrooms} Bed / ${data.product.bathrooms} Bath</span>
        </div>
        `
            : ""
        }
      </div>

      <div class="section">
        <h3>Pricing Details</h3>
        <table class="pricing-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Description</th>
              <th class="price">Price</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Base Model</td>
              <td>${data.product?.name || "Custom Build"}</td>
              <td class="price">$${((data.pricing?.subtotal || 0) - (data.pricing?.deliveryPrice || 0) - data.options.reduce((sum, opt) => sum + opt.price, 0)).toLocaleString()}</td>
            </tr>
            ${data.options
              .map(
                (option) => `
            <tr>
              <td>Option</td>
              <td>${option.name}</td>
              <td class="price">$${option.price.toLocaleString()}</td>
            </tr>
            `,
              )
              .join("")}
            <tr>
              <td>Delivery</td>
              <td>${data.delivery?.name || "Standard Delivery"} ${data.delivery?.distance ? `(${data.delivery.distance} miles)` : ""}</td>
              <td class="price">${(data.pricing?.deliveryPrice || 0) === 0 ? "FREE" : `$${(data.pricing?.deliveryPrice || 0).toLocaleString()}`}</td>
            </tr>
            <tr>
              <td colspan="2"><strong>Subtotal</strong></td>
              <td class="price"><strong>$${(data.pricing?.subtotal || 0).toLocaleString()}</strong></td>
            </tr>
            ${
              (data.pricing?.discount || 0) > 0
                ? `
            <tr style="color: #dc2626;">
              <td colspan="2">Discount (${data.pricing?.discount || 0}%)</td>
              <td class="price">-$${(data.pricing?.discountAmount || 0).toLocaleString()}</td>
            </tr>
            `
                : ""
            }
            <tr>
              <td colspan="2">Tax (${data.pricing?.taxRate || 0}%)</td>
              <td class="price">$${(data.pricing?.taxAmount || 0).toLocaleString()}</td>
            </tr>
            <tr class="total-row">
              <td colspan="2">TOTAL</td>
              <td class="price">$${(data.pricing?.total || 0).toLocaleString()}</td>
            </tr>
          </tbody>
        </table>
      </div>

      ${
        data.rto?.enabled
          ? `
      <div class="section">
        <h3>Rent-to-Own Details</h3>
        <div class="info-row">
          <span class="label">Down Payment:</span>
          <span class="value">$${(data.rto?.downPayment || 0).toLocaleString()}</span>
        </div>
        <div class="info-row">
          <span class="label">Monthly Payment:</span>
          <span class="value">$${(data.rto?.monthlyPayment || 0).toLocaleString()}</span>
        </div>
        <div class="info-row">
          <span class="label">Term:</span>
          <span class="value">${data.rto?.term || 0} months</span>
        </div>
        <div class="info-row">
          <span class="label">Interest Rate:</span>
          <span class="value">${data.rto?.interestRate || 0}%</span>
        </div>
        <div class="info-row">
          <span class="label">Total of Payments:</span>
          <span class="value">$${(data.rto?.totalOfPayments || 0).toLocaleString()}</span>
        </div>
      </div>
      `
          : ""
      }

      ${
        data.notes
          ? `
      <div class="notes">
        <h4 style="margin-top: 0;">Additional Notes:</h4>
        <p style="margin-bottom: 0;">${data.notes}</p>
      </div>
      `
          : ""
      }

      <div class="footer">
        <p><strong>Wolf Valley Buildings</strong> | 3461 FM934, Itasca, TX 76055</p>
        <p>This quote is valid for 30 days from the date above. Prices subject to change based on material costs and availability.</p>
        <p>Free delivery within 150 miles. Additional delivery charges apply beyond 150 miles at $20 per mile.</p>
      </div>
    </body>
    </html>
  `
}
