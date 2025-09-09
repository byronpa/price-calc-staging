import { type NextRequest, NextResponse } from "next/server"
import { OptionsDatabase } from "@/lib/database-options"
import { cookies } from "next/headers"
import { DatabaseService } from "@/lib/database"

interface CsvRow {
  [key: string]: string
}

function parseCSV(csvText: string): CsvRow[] {
  const lines = csvText.trim().split("\n")
  if (lines.length < 2) {
    throw new Error("CSV must have at least a header row and one data row")
  }

  // Parse headers - handle quoted headers and normalize
  const headers = lines[0].split(",").map((header) =>
    header
      .trim()
      .replace(/^"(.*)"$/, "$1")
      .toLowerCase()
      .replace(/\s+/g, "_"),
  )

  console.log("Parsed CSV headers:", headers)

  const rows: CsvRow[] = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    // Advanced CSV parsing - handle quoted values and commas within quotes
    const values: string[] = []
    let currentValue = ""
    let inQuotes = false

    for (let j = 0; j < line.length; j++) {
      const char = line[j]

      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === "," && !inQuotes) {
        values.push(currentValue.trim().replace(/^"(.*)"$/, "$1"))
        currentValue = ""
      } else {
        currentValue += char
      }
    }
    values.push(currentValue.trim().replace(/^"(.*)"$/, "$1")) // Add the last value

    if (values.length >= headers.length) {
      const row: CsvRow = {}
      headers.forEach((header, index) => {
        row[header] = values[index] || ""
      })
      rows.push(row)
    }
  }

  console.log(`Parsed ${rows.length} data rows from CSV`)
  return rows
}

function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function extractKeywords(str: string): string[] {
  return normalizeString(str)
    .split(" ")
    .filter((word) => word.length > 2)
    .filter((word) => !["the", "and", "for", "per", "with", "inch", "foot", "feet"].includes(word))
}

function calculateSimilarity(str1: string, str2: string): number {
  const words1 = extractKeywords(str1)
  const words2 = extractKeywords(str2)

  if (words1.length === 0 || words2.length === 0) return 0

  const commonWords = words1.filter((word) => words2.includes(word))
  const totalWords = Math.max(words1.length, words2.length)

  return (commonWords.length / totalWords) * 100
}

function findMatchingOptionId(csvRow: CsvRow, allOptions: any[]): { id: string; confidence: number } | null {
  // Get entry name from CSV
  const entryNameColumns = ["entry_name", "name", "item", "product", "description", "item_name", "product_name"]
  let entryName = ""

  for (const col of entryNameColumns) {
    if (csvRow[col]) {
      entryName = csvRow[col].trim()
      break
    }
  }

  if (!entryName) return null

  const normalizedEntryName = normalizeString(entryName)
  const entryKeywords = extractKeywords(entryName)

  let bestMatch: { id: string; confidence: number } | null = null

  for (const option of allOptions) {
    let confidence = 0

    // Exact name match (highest confidence)
    if (normalizeString(option.name) === normalizedEntryName) {
      return { id: option.id, confidence: 100 }
    }

    // Exact ID match (convert kebab-case to words)
    const optionIdWords = option.id.replace(/-/g, " ")
    if (normalizeString(optionIdWords) === normalizedEntryName) {
      return { id: option.id, confidence: 95 }
    }

    // Calculate similarity based on keywords
    const nameSimilarity = calculateSimilarity(entryName, option.name)
    const idSimilarity = calculateSimilarity(entryName, optionIdWords)
    confidence = Math.max(nameSimilarity, idSimilarity)

    // Boost confidence for category matches
    if (option.category) {
      const categoryWords = option.category.replace(/-/g, " ")
      const categorySimilarity = calculateSimilarity(entryName, categoryWords)
      confidence += categorySimilarity * 0.3
    }

    // Special handling for common construction terms
    const constructionTerms = {
      cabinet: ["cabinet", "cabinets"],
      kitchen: ["kitchen"],
      bathroom: ["bathroom", "bath", "vanity"],
      flooring: ["flooring", "floor", "vinyl", "plank", "laminate"],
      countertop: ["countertop", "counter", "granite", "formica"],
      siding: ["siding", "lap", "board", "batten"],
      roofing: ["roofing", "roof", "metal", "shingle"],
      insulation: ["insulation", "fiberglass", "spray", "foam"],
      electrical: ["electrical", "electric", "outlet", "switch"],
      plumbing: ["plumbing", "plumb", "water", "pipe"],
      hvac: ["hvac", "heating", "cooling", "air"],
      drywall: ["drywall", "sheetrock", "gypsum"],
      paint: ["paint", "painted", "primer"],
      stain: ["stain", "stained", "clear"],
      wood: ["wood", "lumber", "oak", "pine", "hickory"],
    }

    for (const [term, variations] of Object.entries(constructionTerms)) {
      const entryHasTerm = variations.some((v) => normalizedEntryName.includes(v))
      const optionHasTerm =
        variations.some((v) => normalizeString(option.name).includes(v)) ||
        variations.some((v) => normalizeString(option.id).includes(v))

      if (entryHasTerm && optionHasTerm) {
        confidence += 15
      }
    }

    // Boost for unit matches
    if (csvRow.unit && option.unit) {
      const csvUnit = normalizeString(csvRow.unit)
      const optionUnit = normalizeString(option.unit)
      if (csvUnit === optionUnit || csvUnit.includes(optionUnit) || optionUnit.includes(csvUnit)) {
        confidence += 10
      }
    }

    // Partial string matching
    if (
      normalizedEntryName.includes(normalizeString(option.name)) ||
      normalizeString(option.name).includes(normalizedEntryName)
    ) {
      confidence += 20
    }

    // Update best match if this is better
    if (confidence > 25 && (!bestMatch || confidence > bestMatch.confidence)) {
      bestMatch = { id: option.id, confidence }
    }
  }

  return bestMatch
}

export async function POST(request: NextRequest) {
  try {
    // Admin gate: require valid session and admin email
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get("session")?.value
    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const session = await DatabaseService.getSession(sessionToken)
    if (!session) {
      cookieStore.delete("session")
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const email = session.email?.toLowerCase?.() || ""
    const local = email.split("@")[0]
    const adminLocals = new Set(["Waldon", "Kendall", "Charles"]) // admin names
    if (!adminLocals.has(local)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const formData = await request.formData()
    const file = formData.get("csvFile") as File

    if (!file) {
      return NextResponse.json({ error: "No CSV file provided" }, { status: 400 })
    }

    if (!file.name.endsWith(".csv")) {
      return NextResponse.json({ error: "File must be a CSV file" }, { status: 400 })
    }

    console.log(`Processing CSV file: ${file.name} (${file.size} bytes)`)

    // Read file content
    const csvText = await file.text()

    // Parse CSV
    const csvRows = parseCSV(csvText)

    if (csvRows.length === 0) {
      return NextResponse.json({ error: "CSV file is empty or invalid" }, { status: 400 })
    }

    // Initialize database if needed
    await OptionsDatabase.initializeFromStaticData()

    // Get all existing options
    const allOptions = await OptionsDatabase.getAllOptions()
    console.log(`Found ${allOptions.length} options in database`)

    // Process CSV rows and find matches
    const updates: Array<{
      id: string
      unitPrice: number
      basePrice?: number
      defaultQuantity?: number
      originalName: string
      confidence: number
    }> = []
    const notFound: Array<{ name: string; reason: string }> = []

    console.log(`Processing ${csvRows.length} CSV rows...`)

    for (let i = 0; i < csvRows.length; i++) {
      const row = csvRows[i]

      // Progress logging every 50 rows
      if (i % 50 === 0) {
        console.log(`Processing row ${i + 1}/${csvRows.length}`)
      }

      // Get entry name
      const entryNameColumns = ["entry_name", "name", "item", "product", "description"]
      let itemName = ""
      for (const col of entryNameColumns) {
        if (row[col]) {
          itemName = row[col].trim()
          break
        }
      }

      if (!itemName) {
        continue // Skip rows without names
      }

      // Get price from various possible columns
      const priceColumns = ["price", "unit_price", "unitprice", "cost", "amount", "value"]
      let itemPrice = 0
      let priceSource = ""

      for (const col of priceColumns) {
        if (row[col]) {
          const priceStr = row[col].replace(/[$,\s]/g, "").trim()
          const price = Number.parseFloat(priceStr)
          if (!isNaN(price) && price > 0) {
            itemPrice = price
            priceSource = col
            break
          }
        }
      }

      // Get quantity from various possible columns
      const quantityColumns = ["quantity", "qty", "default_quantity", "defaultquantity", "amount"]
      let itemQuantity: number | undefined
      let quantitySource = ""

      for (const col of quantityColumns) {
        if (row[col]) {
          const qtyStr = row[col].replace(/[^0-9.]/g, "").trim()
          const qty = Number.parseFloat(qtyStr)
          if (!isNaN(qty) && qty > 0) {
            itemQuantity = qty
            quantitySource = col
            break
          }
        }
      }

      if (!itemName) {
        notFound.push({ name: itemName || "Unknown", reason: "No item name found" })
        continue
      }

      if (itemPrice <= 0) {
        notFound.push({ name: itemName, reason: "No valid price found" })
        continue
      }

      // Find matching option with improved algorithm
      const match = findMatchingOptionId(row, allOptions)

      if (match && match.confidence > 25) {
        // Lower threshold for more matches
        const updateData: any = {
          id: match.id,
          unitPrice: itemPrice,
          basePrice: itemPrice,
          originalName: itemName,
          confidence: match.confidence,
        }

        if (itemQuantity !== undefined && itemQuantity > 0) {
          updateData.defaultQuantity = itemQuantity
        }

        updates.push(updateData)
      } else {
        const reason = match ? `Low confidence match (${match.confidence.toFixed(1)}%)` : "No matching option found"
        notFound.push({ name: itemName, reason })
      }
    }

    console.log(`\nProcessing complete:`)
    console.log(`  Total CSV rows: ${csvRows.length}`)
    console.log(`  Matched items: ${updates.length}`)
    console.log(`  Not found items: ${notFound.length}`)

    // Perform bulk update
    let updatedCount = 0
    const updateResults: Array<{ id: string; name: string; success: boolean; error?: string }> = []

    if (updates.length > 0) {
      console.log(`\nUpdating database...`)
      for (let i = 0; i < updates.length; i++) {
        const update = updates[i]

        // Progress logging
        if (i % 10 === 0) {
          console.log(`Updating ${i + 1}/${updates.length}`)
        }

        try {
          const success = await OptionsDatabase.updateOptionPrice(
            update.id,
            update.unitPrice,
            update.basePrice,
            update.defaultQuantity,
          )

          if (success) {
            updatedCount++
            updateResults.push({ id: update.id, name: update.originalName, success: true })
          } else {
            updateResults.push({
              id: update.id,
              name: update.originalName,
              success: false,
              error: "Database update failed",
            })
          }
        } catch (error) {
          updateResults.push({
            id: update.id,
            name: update.originalName,
            success: false,
            error: error instanceof Error ? error.message : "Unknown error",
          })
          console.error(`Error updating ${update.id}:`, error)
        }
      }
    }

    const response = {
      success: true,
      message: `CSV processed successfully. Updated ${updatedCount} out of ${updates.length} matched items.`,
      stats: {
        totalRows: csvRows.length,
        matchedItems: updates.length,
        updatedItems: updatedCount,
        notFoundItems: notFound.length,
      },
      updates: updateResults.filter((r) => r.success).map((r) => ({ id: r.id, name: r.name })),
      notFound: notFound.slice(0, 50).map((nf) => `${nf.name} (${nf.reason})`), // Limit to first 50
      errors: updateResults.filter((r) => !r.success).map((r) => `${r.name}: ${r.error}`),
    }

    console.log(`\nResponse summary: ${updatedCount} updated, ${notFound.length} not found`)
    return NextResponse.json(response)
  } catch (error) {
    console.error("CSV upload error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to process CSV file" },
      { status: 500 },
    )
  }
}
