import { NextRequest, NextResponse } from "next/server"
import { ModelsDatabase } from "@/lib/database-models"
import type { ProductModel } from "@/types/quote"
import { cookies } from "next/headers"
import { DatabaseService } from "@/lib/database"
import { isCFO, isAdmin } from "@/lib/roles"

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

// GET - Fetch all models or filter by productType
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const productType = searchParams.get("productType")

    if (productType) {
      const models = await ModelsDatabase.getModelsByProductType(productType)
      return NextResponse.json({ success: true, models })
    } else {
      const models = await ModelsDatabase.getAllModels()
      return NextResponse.json({ success: true, models })
    }
  } catch (error) {
    console.error("Error fetching models:", error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to fetch models" },
      { status: 500 },
    )
  }
}

// POST - Create a new model (CFO/Admin only)
export async function POST(request: NextRequest) {
  try {
    await requireCFOOrAdmin()
    
    const body = await request.json()
    const modelData: Omit<ProductModel, "_id" | "createdAt" | "updatedAt"> = body

    // Validate required fields
    if (!modelData.id || !modelData.name || !modelData.productType || !modelData.basePrice) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: id, name, productType, basePrice" },
        { status: 400 },
      )
    }

    // Check if model already exists
    const existing = await ModelsDatabase.getModelById(modelData.id)
    if (existing) {
      return NextResponse.json({ success: false, error: `Model with id ${modelData.id} already exists` }, { status: 409 })
    }

    const createdModel = await ModelsDatabase.createModel(modelData)
    return NextResponse.json({ success: true, model: createdModel }, { status: 201 })
  } catch (error) {
    console.error("Error creating model:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to create model"
    const status = errorMessage === "Unauthorized" || errorMessage === "Forbidden" ? 403 : 500
    return NextResponse.json({ success: false, error: errorMessage }, { status })
  }
}

// PUT - Update an existing model (CFO/Admin only)
export async function PUT(request: NextRequest) {
  try {
    await requireCFOOrAdmin()
    
    const body = await request.json()
    const { id, ...updates } = body

    if (!id) {
      return NextResponse.json({ success: false, error: "Model id is required" }, { status: 400 })
    }

    const success = await ModelsDatabase.updateModel(id, updates)
    if (!success) {
      return NextResponse.json({ success: false, error: "Model not found or no changes made" }, { status: 404 })
    }

    const updatedModel = await ModelsDatabase.getModelById(id)
    return NextResponse.json({ success: true, model: updatedModel })
  } catch (error) {
    console.error("Error updating model:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to update model"
    const status = errorMessage === "Unauthorized" || errorMessage === "Forbidden" ? 403 : 500
    return NextResponse.json({ success: false, error: errorMessage }, { status })
  }
}

// DELETE - Delete a model (CFO/Admin only)
export async function DELETE(request: NextRequest) {
  try {
    await requireCFOOrAdmin()
    
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ success: false, error: "Model id is required" }, { status: 400 })
    }

    const success = await ModelsDatabase.deleteModel(id)
    if (!success) {
      return NextResponse.json({ success: false, error: "Model not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: "Model deleted successfully" })
  } catch (error) {
    console.error("Error deleting model:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to delete model"
    const status = errorMessage === "Unauthorized" || errorMessage === "Forbidden" ? 403 : 500
    return NextResponse.json({ success: false, error: errorMessage }, { status })
  }
}
