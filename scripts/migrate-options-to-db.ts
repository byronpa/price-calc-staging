import { OptionsDatabase } from "../lib/database-options"

async function migrateOptionsToDatabase() {
  try {
    console.log("Starting migration of options to database...")

    // Initialize database connection and migrate data
    await OptionsDatabase.initializeFromStaticData()

    // Verify the migration
    const allOptions = await OptionsDatabase.getAllOptions()
    console.log(`Migration completed. Total options in database: ${allOptions.length}`)

    // Show breakdown by product type
    const productTypes = ["tiny-homes", "sheds", "cabin-shells", "partials", "products"]
    for (const productType of productTypes) {
      const options = await OptionsDatabase.getOptionsByProductType(productType)
      console.log(`${productType}: ${options.length} options`)
    }

    // Show some sample options
    console.log("\nSample options:")
    allOptions.slice(0, 5).forEach((option) => {
      console.log(`- ${option.name} (${option.id}): $${option.unitPrice} per ${option.unit}`)
    })

    await OptionsDatabase.disconnect()
    console.log("Migration completed successfully!")
  } catch (error) {
    console.error("Migration failed:", error)
    process.exit(1)
  }
}

// Run migration
migrateOptionsToDatabase()
