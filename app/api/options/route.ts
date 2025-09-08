import { type NextRequest, NextResponse } from "next/server"
import { OptionsDatabase } from "@/lib/database-options"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productType = searchParams.get("productType")

    let options
    if (productType) {
      options = await OptionsDatabase.getOptionsByProductType(productType)
    } else {
      options = await OptionsDatabase.getAllOptions()
    }

    return NextResponse.json({
      success: true,
      options,
      count: options.length,
    })
  } catch (error) {
    console.error("Error fetching options:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch options" },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action } = body

    if (action === "initialize") {
      await OptionsDatabase.initializeFromStaticData()
      return NextResponse.json({
        success: true,
        message: "Database initialized successfully",
      })
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("Error in options POST:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to process request" },
      { status: 500 },
    )
  }
}
