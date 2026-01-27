import { MongoClient, type Db, type Collection } from "mongodb"
import type { ProductModel } from "@/types/quote"

if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI environment variable is required")
}

let client: MongoClient
let db: Db
let isConnected = false

export interface ModelItem extends ProductModel {
  _id?: string
  createdAt: Date
  updatedAt: Date
}

export class ModelsDatabase {
  static async connect() {
    if (isConnected) {
      return db
    }

    try {
      console.log("Connecting to MongoDB for models...")
      client = new MongoClient(process.env.MONGODB_URI!)
      await client.connect()
      db = client.db("wolfvalley_options")
      isConnected = true
      console.log("Connected to MongoDB models database successfully")
      return db
    } catch (error) {
      console.error("MongoDB models connection error:", error)
      throw error
    }
  }

  static async getModelsCollection(): Promise<Collection<ModelItem>> {
    const database = await this.connect()
    return database.collection<ModelItem>("models")
  }

  static async getAllModels(): Promise<ModelItem[]> {
    try {
      const collection = await this.getModelsCollection()
      return await collection.find({}).toArray()
    } catch (error) {
      console.error("Error fetching all models:", error)
      throw error
    }
  }

  static async getModelsByProductType(productType: string): Promise<ModelItem[]> {
    try {
      const collection = await this.getModelsCollection()
      return await collection.find({ productType: productType as ProductModel["productType"] }).toArray()
    } catch (error) {
      console.error(`Error fetching models for product type ${productType}:`, error)
      throw error
    }
  }

  static async getModelById(id: string): Promise<ModelItem | null> {
    try {
      const collection = await this.getModelsCollection()
      return await collection.findOne({ id })
    } catch (error) {
      console.error(`Error fetching model with id ${id}:`, error)
      throw error
    }
  }

  static async createModel(model: Omit<ModelItem, "_id" | "createdAt" | "updatedAt">): Promise<ModelItem> {
    try {
      const collection = await this.getModelsCollection()
      const now = new Date()

      // Check if model with same id already exists
      const existing = await collection.findOne({ id: model.id })
      if (existing) {
        throw new Error(`Model with id ${model.id} already exists`)
      }

      const modelItem: ModelItem = {
        ...model,
        createdAt: now,
        updatedAt: now,
      }

      const result = await collection.insertOne(modelItem as any)
      if (!result.insertedId) {
        throw new Error("Failed to create model")
      }

      return modelItem
    } catch (error) {
      console.error("Error creating model:", error)
      throw error
    }
  }

  static async updateModel(id: string, updates: Partial<Omit<ModelItem, "_id" | "id" | "createdAt">>): Promise<boolean> {
    try {
      const collection = await this.getModelsCollection()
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
      console.error(`Error updating model ${id}:`, error)
      throw error
    }
  }

  static async deleteModel(id: string): Promise<boolean> {
    try {
      const collection = await this.getModelsCollection()
      const result = await collection.deleteOne({ id })
      return result.deletedCount > 0
    } catch (error) {
      console.error(`Error deleting model ${id}:`, error)
      throw error
    }
  }

  static async initializeFromStaticData(): Promise<void> {
    try {
      const collection = await this.getModelsCollection()

      // Check if data already exists
      const existingCount = await collection.countDocuments()
      if (existingCount > 0) {
        console.log(`Database already has ${existingCount} models. Skipping initialization.`)
        return
      }

      console.log("Initializing database with static model data...")

      // Import static data
      const { wolfValleyProducts } = await import("@/data/wolf-valley-products")

      const now = new Date()
      const models: ModelItem[] = wolfValleyProducts.map((model) => ({
        ...model,
        createdAt: now,
        updatedAt: now,
      }))

      if (models.length > 0) {
        await collection.insertMany(models as any)
        console.log(`Successfully initialized ${models.length} models in database`)
      } else {
        console.log("No models to initialize")
      }
    } catch (error) {
      console.error("Error initializing models database:", error)
      throw error
    }
  }
}
