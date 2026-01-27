/**
 * Script to initialize MongoDB with hardcoded model data
 * Run with: npx tsx scripts/initialize-models.ts
 * Or: ts-node scripts/initialize-models.ts
 */

import { ModelsDatabase } from "../lib/database-models"

async function initialize() {
  try {
    console.log("Starting model database initialization...")
    await ModelsDatabase.initializeFromStaticData()
    console.log("✅ Models database initialized successfully!")
    process.exit(0)
  } catch (error) {
    console.error("❌ Error initializing models database:", error)
    process.exit(1)
  }
}

initialize()
