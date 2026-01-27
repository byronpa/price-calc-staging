import { NextResponse } from "next/server"
import { ModelsDatabase } from "@/lib/database-models"

// POST - Initialize database with static model data
export async function POST() {
  try {
    await ModelsDatabase.initializeFromStaticData()
    return NextResponse.json({ success: true, message: "Models database initialized successfully" })
  } catch (error) {
    console.error("Error initializing models database:", error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to initialize models database" },
      { status: 500 },
    )
  }
}
