import { type NextRequest, NextResponse } from "next/server"
import { OptionsDatabase } from "@/lib/database-options"
import { cookies } from "next/headers"
import { DatabaseService } from "@/lib/database"
import { isCFO, isAdmin } from "@/lib/roles"
import type { OptionItem } from "@/lib/database-options"

// Helper to require CFO or Admin session
async function requireCFOOrAdmin() {
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get("session")?.value

  if (!sessionToken) {
    throw new Error("Unauthorized")
  }

  const session = await DatabaseService.getSession(sessionToken)
  if (!session) {
    throw new Error("Unauthorized")
  }

  const email = session.email
  if (!isCFO(email) && !isAdmin(email)) {
    throw new Error("Forbidden")
  }

  return email
}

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
      { success: false, error: error instanceof Error ? error.message : "Failed to fetch options" },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireCFOOrAdmin()
    
    const body = await request.json()
    const { action } = body

    if (action === "initialize") {
      await OptionsDatabase.initializeFromStaticData()
      return NextResponse.json({
        success: true,
        message: "Database initialized successfully",
      })
    }

    // Create new option
    const optionData: Omit<OptionItem, "_id" | "createdAt" | "updatedAt"> = body

    // Validate required fields
    if (!optionData.id || !optionData.name || !optionData.productType || optionData.unitPrice === undefined) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: id, name, productType, unitPrice" },
        { status: 400 },
      )
    }

    // Check if option already exists
    const existing = await OptionsDatabase.getOptionById(optionData.id)
    if (existing) {
      return NextResponse.json({ success: false, error: `Option with id ${optionData.id} already exists` }, { status: 409 })
    }

    const createdOption = await OptionsDatabase.createOption(optionData)
    return NextResponse.json({ success: true, option: createdOption }, { status: 201 })
  } catch (error) {
    console.error("Error in options POST:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to process request"
    const status = errorMessage === "Unauthorized" || errorMessage === "Forbidden" ? 403 : 500
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status },
    )
  }
}

// PUT - Update an existing option (CFO/Admin only)
export async function PUT(request: NextRequest) {
  try {
    await requireCFOOrAdmin()
    
    const body = await request.json()
    const { id, ...updates } = body

    if (!id) {
      return NextResponse.json({ success: false, error: "Option id is required" }, { status: 400 })
    }

    const success = await OptionsDatabase.updateOption(id, updates)
    if (!success) {
      return NextResponse.json({ success: false, error: "Option not found or no changes made" }, { status: 404 })
    }

    const updatedOption = await OptionsDatabase.getOptionById(id)
    return NextResponse.json({ success: true, option: updatedOption })
  } catch (error) {
    console.error("Error updating option:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to update option"
    const status = errorMessage === "Unauthorized" || errorMessage === "Forbidden" ? 403 : 500
    return NextResponse.json({ success: false, error: errorMessage }, { status })
  }
}

// DELETE - Delete an option (CFO/Admin only)
export async function DELETE(request: NextRequest) {
  try {
    await requireCFOOrAdmin()
    
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ success: false, error: "Option id is required" }, { status: 400 })
    }

    const success = await OptionsDatabase.deleteOption(id)
    if (!success) {
      return NextResponse.json({ success: false, error: "Option not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: "Option deleted successfully" })
  } catch (error) {
    console.error("Error deleting option:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to delete option"
    const status = errorMessage === "Unauthorized" || errorMessage === "Forbidden" ? 403 : 500
    return NextResponse.json({ success: false, error: errorMessage }, { status })
  }
}
