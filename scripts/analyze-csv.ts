async function analyzeCsv() {
  try {
    console.log("Fetching CSV file...")
    const response = await fetch(
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Sortly%20Prices%202025-1V8180sDazdR90gcZgJNswv4GgibEi.csv",
    )

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const csvText = await response.text()
    console.log("CSV file fetched successfully")
    console.log(`File size: ${csvText.length} characters`)

    // Parse CSV headers
    const lines = csvText.trim().split("\n")
    const headers = lines[0].split(",").map((header) => header.trim().replace(/^"(.*)"$/, "$1"))

    console.log("CSV Headers:", headers)
    console.log("Total rows:", lines.length - 1)

    // Show first few data rows
    console.log("\nFirst 10 data rows:")
    for (let i = 1; i <= Math.min(10, lines.length - 1); i++) {
      const values = lines[i].split(",").map((val) => val.trim().replace(/^"(.*)"$/, "$1"))
      const row: Record<string, string> = {}
      headers.forEach((header, index) => {
        row[header] = values[index] || ""
      })
      console.log(`Row ${i}:`, row)
    }

    // Analyze data structure
    console.log("\nColumn analysis:")
    headers.forEach((header, index) => {
      const sampleValues = lines
        .slice(1, 11)
        .map((line) => {
          const values = line.split(",")
          return values[index]?.trim().replace(/^"(.*)"$/, "$1") || ""
        })
        .filter((val) => val)

      console.log(`${header}: [${sampleValues.slice(0, 3).join(", ")}...]`)
    })

    // Look for specific patterns that might match our database
    console.log("\nLooking for kitchen cabinet entries...")
    const kitchenEntries = lines.slice(1).filter((line) => {
      const values = line.split(",")
      const entryName =
        values[0]
          ?.trim()
          .replace(/^"(.*)"$/, "$1")
          .toLowerCase() || ""
      return entryName.includes("kitchen") || entryName.includes("cabinet")
    })

    console.log(`Found ${kitchenEntries.length} kitchen-related entries`)
    kitchenEntries.slice(0, 5).forEach((line, index) => {
      const values = line.split(",").map((val) => val.trim().replace(/^"(.*)"$/, "$1"))
      const row: Record<string, string> = {}
      headers.forEach((header, idx) => {
        row[header] = values[idx] || ""
      })
      console.log(`Kitchen entry ${index + 1}:`, row)
    })

    // Analyze price and quantity columns
    console.log("\nAnalyzing Price and Quantity columns...")
    const priceColumn = headers.find((h) => h.toLowerCase().includes("price"))
    const quantityColumn = headers.find((h) => h.toLowerCase().includes("quantity"))

    if (priceColumn) {
      console.log(`Price column found: ${priceColumn}`)
      const priceIndex = headers.indexOf(priceColumn)
      const samplePrices = lines.slice(1, 6).map((line) => {
        const values = line.split(",")
        return values[priceIndex]?.trim().replace(/^"(.*)"$/, "$1") || ""
      })
      console.log(`Sample prices: ${samplePrices.join(", ")}`)
    }

    if (quantityColumn) {
      console.log(`Quantity column found: ${quantityColumn}`)
      const quantityIndex = headers.indexOf(quantityColumn)
      const sampleQuantities = lines.slice(1, 6).map((line) => {
        const values = line.split(",")
        return values[quantityIndex]?.trim().replace(/^"(.*)"$/, "$1") || ""
      })
      console.log(`Sample quantities: ${sampleQuantities.join(", ")}`)
    }

    // Look for entries that might match our existing options
    console.log("\nLooking for entries that might match existing options...")
    const potentialMatches = [
      "granite",
      "countertop",
      "cabinet",
      "flooring",
      "vinyl",
      "plank",
      "shiplap",
      "drywall",
      "insulation",
    ]

    for (const keyword of potentialMatches) {
      const matches = lines.slice(1).filter((line) => {
        const values = line.split(",")
        const entryName =
          values[0]
            ?.trim()
            .replace(/^"(.*)"$/, "$1")
            .toLowerCase() || ""
        return entryName.includes(keyword)
      })

      if (matches.length > 0) {
        console.log(`\nFound ${matches.length} entries containing "${keyword}":`)
        matches.slice(0, 3).forEach((line, index) => {
          const values = line.split(",").map((val) => val.trim().replace(/^"(.*)"$/, "$1"))
          const row: Record<string, string> = {}
          headers.forEach((header, idx) => {
            row[header] = values[idx] || ""
          })
          console.log(
            `  ${index + 1}: ${row[headers[0]]} - Price: ${row[priceColumn || "Price"]} - Qty: ${row[quantityColumn || "Quantity"]}`,
          )
        })
      }
    }
  } catch (error) {
    console.error("Error analyzing CSV:", error)
  }
}

// Run the analysis
analyzeCsv()
