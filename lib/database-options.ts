import { MongoClient, type Db, type Collection } from "mongodb"

if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI environment variable is required")
}

let client: MongoClient
let db: Db
let isConnected = false

export interface OptionItem {
  _id?: string
  id: string
  name: string
  unitPrice: number
  basePrice?: number
  unit: string
  category: string
  productType: string // 'tiny-homes', 'cabin-shells', 'partials', 'sheds', 'products'
  description?: string
  calculatedBy?: "unit" | "sqft" | "linft" | "custom"
  defaultQuantity?: number
  packages?: string[]
  multiplier?: number
  applicableToSizes?: string[]
  required?: boolean
  compatibility?: string[]
  minSize?: { width: number; length: number }
  maxSize?: { width: number; length: number }
  features?: string[]
  squareFootage?: number
  bedrooms?: number
  bathrooms?: number
  baseDimensions?: { width: number; length: number; height: number }
  maxPrice?: number
  certifiedBuildPercent?: number
  image?: string
  updatedAt: Date
  createdAt: Date
}

export class OptionsDatabase {
  static async connect() {
    if (isConnected) {
      return db
    }

    try {
      console.log("Connecting to MongoDB for options...")
      client = new MongoClient(process.env.MONGODB_URI!)
      await client.connect()
      db = client.db("wolfvalley_options")
      isConnected = true
      console.log("Connected to MongoDB options database successfully")
      return db
    } catch (error) {
      console.error("MongoDB options connection error:", error)
      throw error
    }
  }

  static async getOptionsCollection(): Promise<Collection<OptionItem>> {
    const database = await this.connect()
    return database.collection<OptionItem>("options")
  }

  static async getAllOptions(): Promise<OptionItem[]> {
    try {
      const collection = await this.getOptionsCollection()
      return await collection.find({}).toArray()
    } catch (error) {
      console.error("Error fetching all options:", error)
      throw error
    }
  }

  static async getOptionsByProductType(productType: string): Promise<OptionItem[]> {
    try {
      const collection = await this.getOptionsCollection()
      return await collection.find({ productType }).toArray()
    } catch (error) {
      console.error(`Error fetching options for product type ${productType}:`, error)
      throw error
    }
  }

  static async updateOptionPrice(
    id: string,
    unitPrice: number,
    basePrice?: number,
    defaultQuantity?: number,
  ): Promise<boolean> {
    try {
      const collection = await this.getOptionsCollection()

      // First check if the option exists
      const existingOption = await collection.findOne({ id })
      if (!existingOption) {
        console.error(`Option with id ${id} not found in database`)
        return false
      }

      const updateData: any = {
        unitPrice,
        updatedAt: new Date(),
      }

      if (basePrice !== undefined) {
        updateData.basePrice = basePrice
      }

      if (defaultQuantity !== undefined && defaultQuantity > 0) {
        updateData.defaultQuantity = defaultQuantity
      }

      console.log(`Updating option ${id}:`, updateData)

      const result = await collection.updateOne({ id }, { $set: updateData })

      if (result.modifiedCount > 0) {
        console.log(`Successfully updated option ${id}`)
        return true
      } else {
        console.log(`No changes made to option ${id} (data may be identical)`)
        return false
      }
    } catch (error) {
      console.error(`Error updating option price for ${id}:`, error)
      throw error
    }
  }

  static async bulkUpdatePrices(
    updates: Array<{ id: string; unitPrice: number; basePrice?: number; defaultQuantity?: number }>,
  ): Promise<number> {
    try {
      let updatedCount = 0

      for (const update of updates) {
        const result = await this.updateOptionPrice(
          update.id,
          update.unitPrice,
          update.basePrice,
          update.defaultQuantity,
        )
        if (result) updatedCount++
      }

      console.log(`Bulk update completed: ${updatedCount} items updated out of ${updates.length}`)
      return updatedCount
    } catch (error) {
      console.error("Error in bulk update:", error)
      throw error
    }
  }

  static async getOptionById(id: string): Promise<OptionItem | null> {
    try {
      const collection = await this.getOptionsCollection()
      return await collection.findOne({ id })
    } catch (error) {
      console.error(`Error fetching option with id ${id}:`, error)
      throw error
    }
  }

  static async createOption(option: Omit<OptionItem, "_id" | "createdAt" | "updatedAt">): Promise<OptionItem> {
    try {
      const collection = await this.getOptionsCollection()
      const now = new Date()

      const newOption: OptionItem = {
        ...option,
        createdAt: now,
        updatedAt: now,
      }

      const result = await collection.insertOne(newOption)
      return { ...newOption, _id: result.insertedId.toString() }
    } catch (error) {
      console.error("Error creating option:", error)
      throw error
    }
  }

  static async updateOption(id: string, updates: Partial<Omit<OptionItem, "_id" | "id" | "createdAt">>): Promise<boolean> {
    try {
      const collection = await this.getOptionsCollection()
      const result = await collection.updateOne(
        { id },
        {
          $set: {
            ...updates,
            updatedAt: new Date(),
          },
        },
      )
      return result.modifiedCount > 0
    } catch (error) {
      console.error(`Error updating option ${id}:`, error)
      throw error
    }
  }

  static async deleteOption(id: string): Promise<boolean> {
    try {
      const collection = await this.getOptionsCollection()
      const result = await collection.deleteOne({ id })
      return result.deletedCount > 0
    } catch (error) {
      console.error(`Error deleting option ${id}:`, error)
      throw error
    }
  }

  static async initializeFromStaticData(): Promise<void> {
    try {
      const collection = await this.getOptionsCollection()

      // Check if data already exists
      const existingCount = await collection.countDocuments()
      if (existingCount > 0) {
        console.log(`Database already has ${existingCount} options. Skipping initialization.`)
        return
      }

      console.log("Initializing database with static data...")

      // Import static data
      const { tinyHomeOptions } = await import("@/data/tiny-home-options")
      const { shedOptions } = await import("@/data/shed-options")
      const { cabinShellOptions } = await import("@/data/cabin-shell-options")
      const { partialsOptions } = await import("@/data/partials-options")
      const { wolfValleyProducts } = await import("@/data/wolf-valley-products")

      const now = new Date()
      const allOptions: OptionItem[] = []

      // Convert tiny home options
      tinyHomeOptions.forEach((option) => {
        allOptions.push({
          id: option.id,
          name: option.name,
          unitPrice: option.unitPrice,
          basePrice: option.basePrice,
          unit: option.unit,
          category: option.category,
          productType: "tiny-homes",
          description: option.description,
          calculatedBy: option.calculatedBy,
          defaultQuantity: option.defaultQuantity,
          packages: option.packages,
          multiplier: option.multiplier,
          createdAt: now,
          updatedAt: now,
        })
      })

      // Convert shed options
      shedOptions.forEach((option) => {
        allOptions.push({
          id: option.id,
          name: option.name,
          unitPrice: option.unitPrice,
          unit: option.unit,
          category: option.category,
          productType: "sheds",
          description: option.description,
          calculatedBy: option.calculatedBy,
          defaultQuantity: option.defaultQuantity,
          packages: option.packages,
          applicableToSizes: option.applicableToSizes,
          required: option.required,
          createdAt: now,
          updatedAt: now,
        })
      })

      // Convert cabin shell options
      cabinShellOptions.forEach((option) => {
        allOptions.push({
          id: option.id,
          name: option.name,
          unitPrice: option.unitPrice,
          unit: option.unit,
          category: option.category,
          productType: "cabin-shells",
          description: option.description,
          calculatedBy: option.calculatedBy,
          defaultQuantity: option.defaultQuantity,
          packages: option.packages,
          minSize: option.minSize,
          maxSize: option.maxSize,
          compatibility: option.compatibility,
          createdAt: now,
          updatedAt: now,
        })
      })

      // Convert partials options
      partialsOptions.forEach((option) => {
        allOptions.push({
          id: option.id,
          name: option.name,
          unitPrice: option.unitPrice,
          unit: option.unit,
          category: option.category,
          productType: "partials",
          description: option.description,
          calculatedBy: option.calculatedBy,
          defaultQuantity: option.defaultQuantity,
          packages: option.packages,
          applicableToSizes: option.applicableToSizes,
          required: option.required,
          createdAt: now,
          updatedAt: now,
        })
      })

      // Convert wolf valley products
      wolfValleyProducts.forEach((product) => {
        allOptions.push({
          id: product.id,
          name: product.name,
          unitPrice: product.basePrice,
          basePrice: product.basePrice,
          maxPrice: product.maxPrice,
          unit: "each",
          category: "products",
          productType: product.productType,
          description: product.description,
          squareFootage: product.squareFootage,
          bedrooms: product.bedrooms,
          bathrooms: product.bathrooms,
          features: product.features,
          baseDimensions: product.baseDimensions,
          certifiedBuildPercent: product.certifiedBuildPercent,
          image: product.image,
          createdAt: now,
          updatedAt: now,
        })
      })

      // Insert all options
      if (allOptions.length > 0) {
        await collection.insertMany(allOptions)
        console.log(`Initialized database with ${allOptions.length} options`)

        // Log breakdown by product type
        const productTypes = ["tiny-homes", "sheds", "cabin-shells", "partials", "products"]
        for (const productType of productTypes) {
          const count = allOptions.filter((opt) => opt.productType === productType).length
          console.log(`  ${productType}: ${count} options`)
        }
      }
    } catch (error) {
      console.error("Error initializing database:", error)
      throw error
    }
  }

  static async disconnect() {
    if (client && isConnected) {
      await client.close()
      isConnected = false
      console.log("Disconnected from MongoDB options database")
    }
  }
}

// Handle graceful shutdown
process.on("SIGINT", async () => {
  await OptionsDatabase.disconnect()
  process.exit(0)
})

process.on("SIGTERM", async () => {
  await OptionsDatabase.disconnect()
  process.exit(0)
})
