import { MongoClient, type Db, type Collection } from "mongodb"

if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI environment variable is required")
}

let client: MongoClient
let db: Db
let isConnected = false

export interface VerificationCode {
  _id?: string
  email: string
  code: string
  expires_at: Date
  created_at: Date
}

export interface UserSession {
  _id?: string
  email: string
  session_token: string
  expires_at: Date
  created_at: Date
}

export class DatabaseService {
  static async connect() {
    if (isConnected) {
      return db
    }

    try {
      console.log("Connecting to MongoDB...")
      client = new MongoClient(process.env.MONGODB_URI!)
      await client.connect()
      db = client.db("wolfvalley_auth")
      isConnected = true
      console.log("Connected to MongoDB successfully")
      return db
    } catch (error) {
      console.error("MongoDB connection error:", error)
      throw error
    }
  }

  static async getVerificationCodesCollection(): Promise<Collection<VerificationCode>> {
    const database = await this.connect()
    return database.collection<VerificationCode>("verification_codes")
  }

  static async getUserSessionsCollection(): Promise<Collection<UserSession>> {
    const database = await this.connect()
    return database.collection<UserSession>("user_sessions")
  }

  static async createVerificationCode(email: string, code: string, expirationMinutes = 10) {
    try {
      const collection = await this.getVerificationCodesCollection()

      // Calculate expiration time
      const expiresAt = new Date(Date.now() + expirationMinutes * 60 * 1000)
      const createdAt = new Date()

      // First, clean up any existing codes for this email
      console.log(`Cleaning up existing codes for ${email}`)
      await collection.deleteMany({ email })

      // Insert new verification code
      console.log(`Inserting new verification code for ${email}`)
      const result = await collection.insertOne({
        email,
        code,
        expires_at: expiresAt,
        created_at: createdAt,
      })

      const insertedCode = await collection.findOne({ _id: result.insertedId })
      console.log(`Verification code stored in MongoDB for ${email}:`, insertedCode)
      return insertedCode
    } catch (error) {
      console.error("MongoDB error in createVerificationCode:", error)
      throw error
    }
  }

  static async verifyCode(email: string, code: string) {
    try {
      const collection = await this.getVerificationCodesCollection()

      // Find valid code
      const verificationCode = await collection.findOne({
        email,
        code,
        expires_at: { $gt: new Date() },
      })

      if (verificationCode) {
        // Delete the used code
        await collection.deleteOne({ _id: verificationCode._id })
        console.log(`Verification code used and deleted for ${email}`)
        return true
      }

      console.log(`Invalid or expired verification code for ${email}`)
      return false
    } catch (error) {
      console.error("MongoDB error in verifyCode:", error)
      throw error
    }
  }

  // Updated to 30 days (720 hours)
  static async createSession(email: string, sessionToken: string, expirationHours = 720) {
    try {
      const collection = await this.getUserSessionsCollection()

      const expiresAt = new Date(Date.now() + expirationHours * 60 * 60 * 1000)
      const createdAt = new Date()

      // Clean up old sessions for this user
      await collection.deleteMany({ email })

      // Create new session
      const result = await collection.insertOne({
        email,
        session_token: sessionToken,
        expires_at: expiresAt,
        created_at: createdAt,
      })

      console.log(`Session created for ${email} - expires in ${expirationHours} hours (30 days)`)
      return result
    } catch (error) {
      console.error("MongoDB error in createSession:", error)
      throw error
    }
  }

  static async getSession(sessionToken: string) {
    try {
      const collection = await this.getUserSessionsCollection()

      const session = await collection.findOne({
        session_token: sessionToken,
        expires_at: { $gt: new Date() },
      })

      if (session) {
        console.log(`Valid session found for token`)
      } else {
        console.log(`No valid session found for token`)
      }

      return session
    } catch (error) {
      console.error("MongoDB error in getSession:", error)
      throw error
    }
  }

  static async deleteSession(sessionToken: string) {
    try {
      const collection = await this.getUserSessionsCollection()

      await collection.deleteOne({ session_token: sessionToken })
      console.log(`Session deleted for token`)
    } catch (error) {
      console.error("MongoDB error in deleteSession:", error)
      throw error
    }
  }

  static async cleanupExpiredCodes() {
    try {
      const verificationCollection = await this.getVerificationCodesCollection()
      const sessionCollection = await this.getUserSessionsCollection()

      const now = new Date()

      // Clean up expired verification codes
      const expiredCodes = await verificationCollection.deleteMany({
        expires_at: { $lt: now },
      })

      // Clean up expired sessions
      const expiredSessions = await sessionCollection.deleteMany({
        expires_at: { $lt: now },
      })

      console.log(
        `Cleaned up ${expiredCodes.deletedCount} expired codes and ${expiredSessions.deletedCount} expired sessions`,
      )
    } catch (error) {
      console.error("MongoDB error in cleanupExpiredCodes:", error)
      throw error
    }
  }

  static async disconnect() {
    if (client && isConnected) {
      await client.close()
      isConnected = false
      console.log("Disconnected from MongoDB")
    }
  }
}

// Handle graceful shutdown
process.on("SIGINT", async () => {
  await DatabaseService.disconnect()
  process.exit(0)
})

process.on("SIGTERM", async () => {
  await DatabaseService.disconnect()
  process.exit(0)
})
